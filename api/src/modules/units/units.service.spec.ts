import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { Unit } from './entities/unit.entity.js';
import type { UnitsRepository } from './units.repository.js';
import { UnitsService } from './units.service.js';

function postgresError(code: string): QueryFailedError {
  return new QueryFailedError('SQL', [], Object.assign(new Error('postgres'), { code }));
}

describe('UnitsService', () => {
  const admin: AuthUser = { id: 'a1', role: UserRole.Admin };
  const student: AuthUser = { id: 's1', role: UserRole.Student };
  // Só os campos que o service lê; a entidade completa não importa aqui.
  const defaultUnit = { id: 'u1', name: 'Principal', isActive: true, isDefault: true } as Unit;
  const activeUnit = { id: 'u2', name: 'Centro', isActive: true, isDefault: false } as Unit;
  const inactiveUnit = { id: 'u3', name: 'Antiga', isActive: false, isDefault: false } as Unit;

  const repository = {
    findAll: vi.fn<UnitsRepository['findAll']>(),
    findById: vi.fn<UnitsRepository['findById']>(),
    findByIds: vi.fn<UnitsRepository['findByIds']>(),
    findDefault: vi.fn<UnitsRepository['findDefault']>(),
    create: vi.fn<UnitsRepository['create']>(),
    update: vi.fn<UnitsRepository['update']>(),
    delete: vi.fn<UnitsRepository['delete']>(),
  };
  // O mock implementa só os métodos usados pelo service.
  const service = new UnitsService(repository as unknown as UnitsRepository);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('findAll', () => {
    it('lista só as ativas para o visitante anônimo', async () => {
      repository.findAll.mockResolvedValue([defaultUnit]);

      await expect(service.findAll(undefined, false)).resolves.toEqual([defaultUnit]);
      expect(repository.findAll).toHaveBeenCalledWith(true);
    });

    it('admin pode incluir as desativadas', async () => {
      repository.findAll.mockResolvedValue([defaultUnit, inactiveUnit]);

      await service.findAll(admin, true);

      expect(repository.findAll).toHaveBeenCalledWith(false);
    });

    it('lança 403 quando quem não é admin pede as desativadas', () => {
      expect(() => service.findAll(student, true)).toThrow(ForbiddenException);
      expect(() => service.findAll(undefined, true)).toThrow(ForbiddenException);
      expect(repository.findAll).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('lança 404 quando a unidade não existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findOne(admin, 'x')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('esconde unidade desativada de quem não é admin', async () => {
      repository.findById.mockResolvedValue(inactiveUnit);

      await expect(service.findOne(student, 'u3')).rejects.toBeInstanceOf(NotFoundException);
      await expect(service.findOne(undefined, 'u3')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('mostra unidade desativada ao admin', async () => {
      repository.findById.mockResolvedValue(inactiveUnit);

      await expect(service.findOne(admin, 'u3')).resolves.toBe(inactiveUnit);
    });
  });

  describe('findActiveOrDefault', () => {
    it('usa a unidade padrão quando nenhuma é informada', async () => {
      repository.findDefault.mockResolvedValue(defaultUnit);

      await expect(service.findActiveOrDefault(student, undefined)).resolves.toBe(defaultUnit);
      expect(repository.findById).not.toHaveBeenCalled();
    });

    it('usa a unidade informada quando está ativa', async () => {
      repository.findById.mockResolvedValue(activeUnit);

      await expect(service.findActiveOrDefault(student, 'u2')).resolves.toBe(activeUnit);
    });

    it('lança 404 para unidade inexistente ou desativada, para quem não é admin', async () => {
      repository.findById.mockResolvedValueOnce(null);
      repository.findById.mockResolvedValueOnce(inactiveUnit);

      await expect(service.findActiveOrDefault(student, 'x')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      await expect(service.findActiveOrDefault(student, 'u3')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('lança 400 ao admin para unidade desativada', async () => {
      repository.findById.mockResolvedValue(inactiveUnit);

      await expect(service.findActiveOrDefault(admin, 'u3')).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('lança 404 se não houver unidade padrão', async () => {
      repository.findDefault.mockResolvedValue(null);

      await expect(service.findActiveOrDefault(student, undefined)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('cria a unidade com os dados do DTO', async () => {
      repository.create.mockResolvedValue(activeUnit);

      await expect(service.create({ name: 'Centro', address: 'Rua A' })).resolves.toBe(activeUnit);
      expect(repository.create).toHaveBeenCalledWith({ name: 'Centro', address: 'Rua A' });
    });

    it('converte nome repetido em 409', async () => {
      repository.create.mockRejectedValue(postgresError('23505'));

      await expect(service.create({ name: 'Centro' })).rejects.toThrow(
        new ConflictException('Já existe uma unidade com esse nome'),
      );
    });
  });

  describe('update', () => {
    it('lança 404 quando a unidade não existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.update('x', { name: 'Nova' })).rejects.toBeInstanceOf(NotFoundException);
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('aplica só os campos informados, sem trocar a padrão', async () => {
      repository.findById.mockResolvedValue(activeUnit);
      repository.update.mockResolvedValue(activeUnit);

      await service.update('u2', { address: null });

      expect(repository.update).toHaveBeenCalledWith(
        'u2',
        { name: undefined, address: null, isActive: undefined },
        false,
      );
    });

    it('troca a padrão quando isDefault é true', async () => {
      repository.findById.mockResolvedValue(activeUnit);
      repository.update.mockResolvedValue(activeUnit);

      await service.update('u2', { isDefault: true });

      expect(repository.update).toHaveBeenCalledWith('u2', expect.anything(), true);
    });

    it('lança 409 ao desativar a padrão', async () => {
      repository.findById.mockResolvedValue(defaultUnit);

      await expect(service.update('u1', { isActive: false })).rejects.toThrow(
        new ConflictException('A unidade padrão não pode ser desativada'),
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('lança 409 ao marcar como padrão e desativar ao mesmo tempo', async () => {
      repository.findById.mockResolvedValue(activeUnit);

      await expect(service.update('u2', { isActive: false, isDefault: true })).rejects.toThrow(
        ConflictException,
      );
    });

    it('lança 400 ao tornar padrão uma unidade inativa', async () => {
      repository.findById.mockResolvedValue(inactiveUnit);

      await expect(service.update('u3', { isDefault: true })).rejects.toThrow(
        new BadRequestException('Unidade inativa'),
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('aceita reativar e tornar padrão na mesma alteração', async () => {
      repository.findById.mockResolvedValue(inactiveUnit);
      repository.update.mockResolvedValue(inactiveUnit);

      await service.update('u3', { isActive: true, isDefault: true });

      expect(repository.update).toHaveBeenCalledWith('u3', expect.anything(), true);
    });

    it('converte a violação do CHECK (padrão desativada em paralelo) em 409', async () => {
      repository.findById.mockResolvedValue(activeUnit);
      repository.update.mockRejectedValue(postgresError('23514'));

      await expect(service.update('u2', { isActive: false })).rejects.toThrow(
        new ConflictException('A unidade padrão não pode ser desativada'),
      );
    });

    it('converte nome repetido em 409', async () => {
      repository.findById.mockResolvedValue(activeUnit);
      repository.update.mockRejectedValue(postgresError('23505'));

      await expect(service.update('u2', { name: 'Principal' })).rejects.toThrow(
        new ConflictException('Já existe uma unidade com esse nome'),
      );
    });

    it('lança 404 quando a unidade some durante a transação', async () => {
      repository.findById.mockResolvedValue(activeUnit);
      repository.update.mockResolvedValue(null);

      await expect(service.update('u2', { name: 'Nova' })).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('remove a unidade', async () => {
      repository.findById.mockResolvedValue(activeUnit);
      repository.delete.mockResolvedValue(true);

      await expect(service.remove('u2')).resolves.toBeUndefined();
      expect(repository.delete).toHaveBeenCalledWith('u2');
    });

    it('lança 404 quando a unidade não existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.remove('x')).rejects.toBeInstanceOf(NotFoundException);
      expect(repository.delete).not.toHaveBeenCalled();
    });

    it('lança 409 ao remover a padrão', async () => {
      repository.findById.mockResolvedValue(defaultUnit);

      await expect(service.remove('u1')).rejects.toBeInstanceOf(ConflictException);
      expect(repository.delete).not.toHaveBeenCalled();
    });

    it('converte a violação de FK (aulas ou matrículas) em 409', async () => {
      repository.findById.mockResolvedValue(activeUnit);
      repository.delete.mockRejectedValue(postgresError('23503'));

      await expect(service.remove('u2')).rejects.toThrow(
        new ConflictException('A unidade possui aulas ou matrículas; desative-a'),
      );
    });

    it('repassa erros que não são de FK', async () => {
      const failure = new Error('conexão perdida');
      repository.findById.mockResolvedValue(activeUnit);
      repository.delete.mockRejectedValue(failure);

      await expect(service.remove('u2')).rejects.toBe(failure);
    });

    it('lança 404 quando a unidade some antes da remoção', async () => {
      repository.findById.mockResolvedValue(activeUnit);
      repository.delete.mockResolvedValue(false);

      await expect(service.remove('u2')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
