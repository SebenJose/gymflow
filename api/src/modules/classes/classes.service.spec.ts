import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { Unit } from '../units/entities/unit.entity.js';
import type { UnitsService } from '../units/units.service.js';
import type { User } from '../users/entities/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import type { ClassesRepository } from './classes.repository.js';
import { ClassesService } from './classes.service.js';
import { GymClass } from './entities/gym-class.entity.js';

describe('ClassesService', () => {
  const admin: AuthUser = { id: 'a1', role: UserRole.Admin };
  const instructor: AuthUser = { id: 'i1', role: UserRole.Instructor };
  const now = new Date('2026-03-10T12:00:00Z');
  const tomorrow = '2026-03-11T18:00:00-03:00';
  const gymClass = { id: 'c1' } as GymClass;
  const mainUnit = { id: 'u1' } as Unit;
  const downtown = { id: 'u2' } as Unit;

  const repository = {
    findById: vi.fn<ClassesRepository['findById']>(),
    findAll: vi.fn<ClassesRepository['findAll']>(),
    create: vi.fn<ClassesRepository['create']>(),
    update: vi.fn<ClassesRepository['update']>(),
    delete: vi.fn<ClassesRepository['delete']>(),
  };
  const usersService = { findById: vi.fn<UsersService['findById']>() };
  const unitsService = { findActiveOrDefault: vi.fn<UnitsService['findActiveOrDefault']>() };
  const clock: Clock = { now: () => now, today: () => '2026-03-10' };
  // Os mocks cobrem só os métodos que o service chama.
  const service = new ClassesService(
    repository as unknown as ClassesRepository,
    usersService as unknown as UsersService,
    unitsService as unknown as UnitsService,
    clock,
  );

  const userWith = (id: string, role: UserRole): User => ({ id, role }) as User;
  const spinning = { name: 'Spinning', startsAt: tomorrow, durationMinutes: 45, capacity: 20 };

  beforeEach(() => {
    vi.resetAllMocks();
    unitsService.findActiveOrDefault.mockResolvedValue(mainUnit);
  });

  describe('findAll', () => {
    it('sem data inicial, lista a partir de hoje', async () => {
      repository.findAll.mockResolvedValue([]);

      await service.findAll({ to: '2026-03-20' });

      expect(repository.findAll).toHaveBeenCalledWith({ from: '2026-03-10', to: '2026-03-20' });
    });

    it('repassa o filtro por unidade', async () => {
      repository.findAll.mockResolvedValue([]);

      await service.findAll({ from: '2026-03-12', unitId: 'u2' });

      expect(repository.findAll).toHaveBeenCalledWith({ from: '2026-03-12', unitId: 'u2' });
    });

    it('lança 400 quando o período está invertido', () => {
      expect(() => service.findAll({ from: '2026-03-10', to: '2026-03-01' })).toThrow(
        BadRequestException,
      );
    });
  });

  describe('findOne', () => {
    it('lança 404 quando a aula não existe', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findOne('c1')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('instrutor que não informa o responsável fica com a aula, na unidade padrão', async () => {
      usersService.findById.mockResolvedValue(userWith('i1', UserRole.Instructor));
      repository.create.mockResolvedValue({ id: 'c1' });
      repository.findById.mockResolvedValue(gymClass);

      await expect(service.create(instructor, spinning)).resolves.toBe(gymClass);

      expect(unitsService.findActiveOrDefault).toHaveBeenCalledWith(instructor, undefined);
      expect(repository.create).toHaveBeenCalledWith({
        name: 'Spinning',
        description: null,
        instructorId: 'i1',
        unitId: 'u1',
        room: null,
        startsAt: new Date(tomorrow),
        durationMinutes: 45,
        capacity: 20,
      });
    });

    it('grava a unidade e a sala informadas', async () => {
      unitsService.findActiveOrDefault.mockResolvedValue(downtown);
      repository.create.mockResolvedValue({ id: 'c1' });
      repository.findById.mockResolvedValue(gymClass);

      await service.create(admin, { ...spinning, unitId: 'u2', room: 'Sala 2' });

      expect(unitsService.findActiveOrDefault).toHaveBeenCalledWith(admin, 'u2');
      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({ unitId: 'u2', room: 'Sala 2' }),
      );
    });

    it('admin pode criar aula sem responsável', async () => {
      repository.create.mockResolvedValue({ id: 'c1' });
      repository.findById.mockResolvedValue(gymClass);

      await service.create(admin, spinning);

      expect(usersService.findById).not.toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({ instructorId: null }),
      );
    });

    it('lança o erro da unidade (404 ou 400) sem gravar', async () => {
      unitsService.findActiveOrDefault.mockRejectedValue(new NotFoundException());

      await expect(service.create(admin, { ...spinning, unitId: 'x1' })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('lança 400 quando o instrutor não atua na unidade', async () => {
      usersService.findById.mockResolvedValue(userWith('i1', UserRole.Instructor));
      repository.create.mockResolvedValue({ failure: 'instructor-outside-unit' });

      await expect(service.create(instructor, spinning)).rejects.toThrow(
        'O instrutor não atua nesta unidade',
      );
    });

    it('lança 400 quando a unidade é desativada antes da gravação', async () => {
      repository.create.mockResolvedValue({ failure: 'unit-unavailable' });

      await expect(service.create(admin, spinning)).rejects.toBeInstanceOf(BadRequestException);
    });

    it('lança 400 quando o responsável não é instrutor', async () => {
      usersService.findById.mockResolvedValue(userWith('s1', UserRole.Student));

      await expect(
        service.create(admin, { ...spinning, instructorId: 's1' }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('lança 400 quando a aula começaria no passado', async () => {
      await expect(
        service.create(admin, { ...spinning, startsAt: '2026-03-10T08:00:00-03:00' }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('update', () => {
    beforeEach(() => {
      repository.update.mockResolvedValue({ id: 'c1' });
      repository.findById.mockResolvedValue(gymClass);
    });

    it('converte o horário e repassa só o que mudou', async () => {
      await service.update(admin, 'c1', { startsAt: tomorrow, capacity: 30 });

      expect(unitsService.findActiveOrDefault).not.toHaveBeenCalled();
      expect(repository.update).toHaveBeenCalledWith('c1', {
        startsAt: new Date(tomorrow),
        capacity: 30,
      });
    });

    it('troca a unidade por uma ativa e remove a sala com null', async () => {
      unitsService.findActiveOrDefault.mockResolvedValue(downtown);

      await service.update(admin, 'c1', { unitId: 'u2', room: null });

      expect(unitsService.findActiveOrDefault).toHaveBeenCalledWith(admin, 'u2');
      expect(repository.update).toHaveBeenCalledWith('c1', { unitId: 'u2', room: null });
    });

    it('reenviar a unidade atual não exige que ela esteja ativa', async () => {
      repository.findById.mockResolvedValue(
        Object.assign(new GymClass(), { id: 'c1', unitId: 'u2' }),
      );

      await service.update(admin, 'c1', { unitId: 'u2', room: 'Sala 3' });

      expect(unitsService.findActiveOrDefault).not.toHaveBeenCalled();
      expect(repository.update).toHaveBeenCalledWith('c1', { unitId: 'u2', room: 'Sala 3' });
    });

    it('remove o responsável quando instructorId é null', async () => {
      await service.update(admin, 'c1', { instructorId: null });

      expect(usersService.findById).not.toHaveBeenCalled();
      expect(repository.update).toHaveBeenCalledWith('c1', { instructorId: null });
    });

    it('mantém o responsável quando instructorId não é enviado', async () => {
      await service.update(admin, 'c1', { name: 'Yoga' });

      expect(usersService.findById).not.toHaveBeenCalled();
      expect(repository.update).toHaveBeenCalledWith('c1', { name: 'Yoga' });
    });

    it('troca o responsável por outro instrutor', async () => {
      usersService.findById.mockResolvedValue(userWith('i2', UserRole.Instructor));

      await service.update(admin, 'c1', { instructorId: 'i2' });

      expect(repository.update).toHaveBeenCalledWith('c1', { instructorId: 'i2' });
    });

    it('lança 400 quando o novo responsável não atua na unidade da aula', async () => {
      usersService.findById.mockResolvedValue(userWith('i2', UserRole.Instructor));
      repository.update.mockResolvedValue({ failure: 'instructor-outside-unit' });

      await expect(service.update(admin, 'c1', { instructorId: 'i2' })).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('lança 404 quando o novo responsável não existe', async () => {
      usersService.findById.mockRejectedValue(new NotFoundException('Usuário não encontrado'));

      await expect(service.update(admin, 'c1', { instructorId: 'x1' })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('lança 409 quando as vagas ficariam abaixo dos inscritos', async () => {
      repository.update.mockRejectedValue(
        new QueryFailedError('UPDATE', [], Object.assign(new Error('check'), { code: '23514' })),
      );

      await expect(service.update(admin, 'c1', { capacity: 1 })).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('lança 404 quando a aula não existe', async () => {
      repository.update.mockResolvedValue({ failure: 'class-not-found' });

      await expect(service.update(admin, 'c1', { name: 'Yoga' })).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('lança 404 quando a aula não existe', async () => {
      repository.delete.mockResolvedValue(false);

      await expect(service.remove('c1')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
