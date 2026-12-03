import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { Plan } from './entities/plan.entity.js';
import { PlanStatus } from './plan-status.js';
import type { PlansRepository } from './plans.repository.js';
import { PlansService } from './plans.service.js';

describe('PlansService', () => {
  const admin: AuthUser = { id: 'a1', role: UserRole.Admin };
  const student: AuthUser = { id: 's1', role: UserRole.Student };
  const activePlan = { id: 'p1', name: 'Mensal', status: PlanStatus.Active } as Plan;
  const inactivePlan = { id: 'p2', name: 'Antigo', status: PlanStatus.Inactive } as Plan;

  const repository = {
    findAll: vi.fn<PlansRepository['findAll']>(),
    findById: vi.fn<PlansRepository['findById']>(),
    countActiveSubscribers: vi.fn<PlansRepository['countActiveSubscribers']>(),
    create: vi.fn<PlansRepository['create']>(),
    update: vi.fn<PlansRepository['update']>(),
    delete: vi.fn<PlansRepository['delete']>(),
  };
  const service = new PlansService(repository as unknown as PlansRepository);
  const uniqueViolation = new QueryFailedError(
    'INSERT',
    [],
    Object.assign(new Error('duplicate key'), { code: '23505' }),
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('countActiveSubscribers', () => {
    it('devolve a contagem do repositório', async () => {
      const counts = [{ planId: 'p1', activeSubscribers: 3 }];
      repository.countActiveSubscribers.mockResolvedValue(counts);

      await expect(service.countActiveSubscribers()).resolves.toEqual(counts);
    });
  });

  describe('findAll', () => {
    it('lista só os ativos por padrão', async () => {
      repository.findAll.mockResolvedValue([activePlan]);

      await expect(service.findAll(student, false)).resolves.toEqual([activePlan]);
      expect(repository.findAll).toHaveBeenCalledWith(true);
    });

    it('admin pode incluir os desativados', async () => {
      repository.findAll.mockResolvedValue([activePlan, inactivePlan]);

      await service.findAll(admin, true);

      expect(repository.findAll).toHaveBeenCalledWith(false);
    });

    it('lança 403 quando quem não é admin pede os desativados', () => {
      expect(() => service.findAll(student, true)).toThrow(ForbiddenException);
      expect(repository.findAll).not.toHaveBeenCalled();
    });

    it('visitante anônimo lista só os ativos', async () => {
      repository.findAll.mockResolvedValue([activePlan]);

      await expect(service.findAll(undefined, false)).resolves.toEqual([activePlan]);
      expect(repository.findAll).toHaveBeenCalledWith(true);
    });

    it('lança 403 quando o visitante anônimo pede os desativados', () => {
      expect(() => service.findAll(undefined, true)).toThrow(ForbiddenException);
      expect(repository.findAll).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('lança 404 quando o plano não existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findOne(admin, 'x')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('esconde plano desativado de quem não é admin', async () => {
      repository.findById.mockResolvedValue(inactivePlan);

      await expect(service.findOne(student, 'p2')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('esconde plano desativado do visitante anônimo', async () => {
      repository.findById.mockResolvedValue(inactivePlan);

      await expect(service.findOne(undefined, 'p2')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('esconde plano em rascunho de quem não é admin', async () => {
      repository.findById.mockResolvedValue({ ...activePlan, status: PlanStatus.Draft });

      await expect(service.findOne(student, 'p1')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('mostra plano ativo ao visitante anônimo', async () => {
      repository.findById.mockResolvedValue(activePlan);

      await expect(service.findOne(undefined, 'p1')).resolves.toBe(activePlan);
    });

    it('mostra plano desativado ao admin', async () => {
      repository.findById.mockResolvedValue(inactivePlan);

      await expect(service.findOne(admin, 'p2')).resolves.toBe(inactivePlan);
    });
  });

  describe('create e update', () => {
    const dto = { name: 'Mensal', monthlyPriceCents: 9990, durationMonths: 1 };

    it('converte nome duplicado em 409 ao criar', async () => {
      repository.create.mockRejectedValue(uniqueViolation);

      await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    });

    it('converte nome duplicado em 409 ao atualizar', async () => {
      repository.update.mockRejectedValue(uniqueViolation);

      await expect(service.update('p1', { name: 'Antigo' })).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('explica o 409 quando outro admin destacou um plano ao mesmo tempo', async () => {
      repository.update.mockRejectedValue(
        new QueryFailedError(
          'UPDATE',
          [],
          Object.assign(new Error('dup'), { code: '23505', constraint: 'uq_plans_featured' }),
        ),
      );

      await expect(service.update('p1', { isFeatured: true })).rejects.toThrow(
        'Outro plano acabou de ser destacado. Tente novamente',
      );
    });

    it('lança 404 ao atualizar plano inexistente', async () => {
      repository.update.mockResolvedValue(null);

      await expect(service.update('x', { name: 'Novo' })).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('lança 404 quando nada foi removido', async () => {
      repository.delete.mockResolvedValue(false);

      await expect(service.remove('x')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('lança 409 quando o plano tem matrículas', async () => {
      repository.delete.mockRejectedValue(
        new QueryFailedError(
          'DELETE',
          [],
          Object.assign(new Error('violates foreign key'), { code: '23503' }),
        ),
      );

      await expect(service.remove('p1')).rejects.toBeInstanceOf(ConflictException);
    });

    it('remove o plano existente', async () => {
      repository.delete.mockResolvedValue(true);

      await expect(service.remove('p1')).resolves.toBeUndefined();
    });
  });
});
