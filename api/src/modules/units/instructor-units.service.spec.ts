import { BadRequestException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { UserRole } from '../../common/types/user-role.js';
import type { User } from '../users/entities/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import type { Unit } from './entities/unit.entity.js';
import type { InstructorUnitsRepository } from './instructor-units.repository.js';
import { InstructorUnitsService } from './instructor-units.service.js';
import type { UnitsRepository } from './units.repository.js';

describe('InstructorUnitsService', () => {
  // Só os campos que o service lê; as entidades completas não importam aqui.
  const instructor = { id: 'i1', role: UserRole.Instructor } as User;
  const student = { id: 's1', role: UserRole.Student } as User;
  const activeUnit = { id: 'u1', isActive: true } as Unit;
  const otherActiveUnit = { id: 'u2', isActive: true } as Unit;
  const inactiveUnit = { id: 'u3', isActive: false } as Unit;

  const instructorUnitsRepository = {
    findUnitsOf: vi.fn<InstructorUnitsRepository['findUnitsOf']>(),
    replace: vi.fn<InstructorUnitsRepository['replace']>(),
    findInstructorsOf: vi.fn<InstructorUnitsRepository['findInstructorsOf']>(),
  };
  const unitsRepository = {
    findByIds: vi.fn<UnitsRepository['findByIds']>(),
    findById: vi.fn<UnitsRepository['findById']>(),
  };
  const usersService = { findById: vi.fn<UsersService['findById']>() };
  // Os mocks implementam só os métodos usados pelo service.
  const service = new InstructorUnitsService(
    instructorUnitsRepository as unknown as InstructorUnitsRepository,
    unitsRepository as unknown as UnitsRepository,
    usersService as unknown as UsersService,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('findMine', () => {
    it('lista as unidades do próprio instrutor', async () => {
      instructorUnitsRepository.findUnitsOf.mockResolvedValue([activeUnit]);

      await expect(service.findMine('i1')).resolves.toEqual([activeUnit]);
      expect(instructorUnitsRepository.findUnitsOf).toHaveBeenCalledWith('i1');
    });
  });

  describe('findForUser', () => {
    it('lança 404 quando o usuário não existe', async () => {
      usersService.findById.mockRejectedValue(new NotFoundException());

      await expect(service.findForUser('x')).rejects.toBeInstanceOf(NotFoundException);
      expect(instructorUnitsRepository.findUnitsOf).not.toHaveBeenCalled();
    });

    it('lista as unidades do usuário', async () => {
      usersService.findById.mockResolvedValue(instructor);
      instructorUnitsRepository.findUnitsOf.mockResolvedValue([activeUnit]);

      await expect(service.findForUser('i1')).resolves.toEqual([activeUnit]);
    });
  });

  describe('findInstructors', () => {
    it('lista os instrutores da unidade', async () => {
      unitsRepository.findById.mockResolvedValue(activeUnit);
      instructorUnitsRepository.findInstructorsOf.mockResolvedValue([instructor]);

      await expect(service.findInstructors('u1')).resolves.toEqual([instructor]);
      expect(instructorUnitsRepository.findInstructorsOf).toHaveBeenCalledWith('u1');
    });

    it('lista também os de unidade desativada (aulas antigas continuam abrindo)', async () => {
      unitsRepository.findById.mockResolvedValue(inactiveUnit);
      instructorUnitsRepository.findInstructorsOf.mockResolvedValue([]);

      await expect(service.findInstructors('u3')).resolves.toEqual([]);
      expect(instructorUnitsRepository.findInstructorsOf).toHaveBeenCalledWith('u3');
    });

    it('lança 404 quando a unidade não existe', async () => {
      unitsRepository.findById.mockResolvedValue(null);

      await expect(service.findInstructors('x')).rejects.toBeInstanceOf(NotFoundException);
      expect(instructorUnitsRepository.findInstructorsOf).not.toHaveBeenCalled();
    });
  });

  describe('replace', () => {
    it('substitui a lista e devolve as unidades atualizadas', async () => {
      usersService.findById.mockResolvedValue(instructor);
      unitsRepository.findByIds.mockResolvedValue([activeUnit, otherActiveUnit]);
      instructorUnitsRepository.findUnitsOf
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([activeUnit, otherActiveUnit]);

      await expect(service.replace('i1', ['u1', 'u2'])).resolves.toEqual([
        activeUnit,
        otherActiveUnit,
      ]);
      expect(instructorUnitsRepository.replace).toHaveBeenCalledWith('i1', ['u1', 'u2']);
    });

    it('aceita lista vazia (remove todas)', async () => {
      usersService.findById.mockResolvedValue(instructor);
      unitsRepository.findByIds.mockResolvedValue([]);
      instructorUnitsRepository.findUnitsOf.mockResolvedValue([]);

      await expect(service.replace('i1', [])).resolves.toEqual([]);
      expect(instructorUnitsRepository.replace).toHaveBeenCalledWith('i1', []);
    });

    it('lança 400 quando o usuário não é instrutor', async () => {
      usersService.findById.mockResolvedValue(student);

      await expect(service.replace('s1', ['u1'])).rejects.toThrow(
        new BadRequestException('Unidades só podem ser atribuídas a instrutores'),
      );
      expect(instructorUnitsRepository.replace).not.toHaveBeenCalled();
    });

    it('lança 404 quando alguma unidade não existe', async () => {
      usersService.findById.mockResolvedValue(instructor);
      unitsRepository.findByIds.mockResolvedValue([activeUnit]);

      await expect(service.replace('i1', ['u1', 'x'])).rejects.toBeInstanceOf(NotFoundException);
      expect(instructorUnitsRepository.replace).not.toHaveBeenCalled();
    });

    it('lança 400 ao acrescentar unidade inativa', async () => {
      usersService.findById.mockResolvedValue(instructor);
      unitsRepository.findByIds.mockResolvedValue([inactiveUnit]);
      instructorUnitsRepository.findUnitsOf.mockResolvedValue([]);

      await expect(service.replace('i1', ['u3'])).rejects.toThrow(
        new BadRequestException('Unidade inativa'),
      );
      expect(instructorUnitsRepository.replace).not.toHaveBeenCalled();
    });

    it('mantém unidade inativa em que o instrutor já atuava', async () => {
      usersService.findById.mockResolvedValue(instructor);
      unitsRepository.findByIds.mockResolvedValue([inactiveUnit]);
      instructorUnitsRepository.findUnitsOf.mockResolvedValue([inactiveUnit]);

      await expect(service.replace('i1', ['u3'])).resolves.toEqual([inactiveUnit]);
      expect(instructorUnitsRepository.replace).toHaveBeenCalledWith('i1', ['u3']);
    });

    it('converte a violação de FK (unidade removida em paralelo) em 404', async () => {
      usersService.findById.mockResolvedValue(instructor);
      unitsRepository.findByIds.mockResolvedValue([activeUnit]);
      instructorUnitsRepository.findUnitsOf.mockResolvedValue([]);
      instructorUnitsRepository.replace.mockRejectedValue(
        new QueryFailedError('INSERT', [], Object.assign(new Error('fk'), { code: '23503' })),
      );

      await expect(service.replace('i1', ['u1'])).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
