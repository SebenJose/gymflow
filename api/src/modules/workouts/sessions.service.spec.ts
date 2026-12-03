import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { WorkoutSession } from './entities/workout-session.entity.js';
import type { Workout } from './entities/workout.entity.js';
import type { SessionsRepository } from './sessions.repository.js';
import { SessionsService } from './sessions.service.js';
import type { WorkoutsService } from './workouts.service.js';

function session(overrides: Partial<WorkoutSession> = {}): WorkoutSession {
  // Só os campos que o service lê; o resto da entidade não importa aqui.
  return {
    id: 'ss1',
    studentId: 's1',
    finishedAt: null,
    pausedAt: null,
    ...overrides,
  } as WorkoutSession;
}

describe('SessionsService', () => {
  const student: AuthUser = { id: 's1', role: UserRole.Student };
  const now = new Date('2026-03-10T12:00:00Z');
  // Só os campos que o service lê da ficha.
  const workout = { id: 'w1', name: 'Treino A' } as Workout;

  const repository = {
    create: vi.fn<SessionsRepository['create']>(),
    findById: vi.fn<SessionsRepository['findById']>(),
    findOpen: vi.fn<SessionsRepository['findOpen']>(),
    findAll: vi.fn<SessionsRepository['findAll']>(),
    pause: vi.fn<SessionsRepository['pause']>(),
    resume: vi.fn<SessionsRepository['resume']>(),
    finish: vi.fn<SessionsRepository['finish']>(),
  };
  const workoutsService = { findOne: vi.fn<WorkoutsService['findOne']>() };
  const clock: Clock = { now: () => now, today: () => '2026-03-10' };
  // Os mocks cobrem só os métodos que o service chama.
  const service = new SessionsService(
    repository as unknown as SessionsRepository,
    workoutsService as unknown as WorkoutsService,
    clock,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('start', () => {
    it('abre o treino da ficha do aluno com o nome dela e a hora atual', async () => {
      workoutsService.findOne.mockResolvedValue(workout);
      repository.create.mockResolvedValue(session());

      await service.start(student, 'w1');

      expect(workoutsService.findOne).toHaveBeenCalledWith(student, 'w1');
      expect(repository.create).toHaveBeenCalledWith({
        studentId: 's1',
        workoutId: 'w1',
        workoutName: 'Treino A',
        startedAt: now,
      });
    });

    it('responde 409 quando já há um treino em aberto (índice único)', async () => {
      workoutsService.findOne.mockResolvedValue(workout);
      repository.create.mockRejectedValue(
        new QueryFailedError('INSERT', [], Object.assign(new Error('dup'), { code: '23505' })),
      );

      await expect(service.start(student, 'w1')).rejects.toThrow(ConflictException);
    });
  });

  describe('transições', () => {
    it('pausa e devolve o treino atualizado', async () => {
      repository.pause.mockResolvedValue(true);
      repository.findById.mockResolvedValue(session({ pausedAt: now }));

      await expect(service.pause(student, 'ss1')).resolves.toMatchObject({ pausedAt: now });
      expect(repository.pause).toHaveBeenCalledWith('ss1', 's1', now);
    });

    it('responde 404 para treino de outro aluno', async () => {
      repository.resume.mockResolvedValue(false);
      repository.findById.mockResolvedValue(session({ studentId: 'outro' }));

      await expect(service.resume(student, 'ss1')).rejects.toThrow(NotFoundException);
    });

    it('responde 404 para treino inexistente', async () => {
      repository.finish.mockResolvedValue(false);
      repository.findById.mockResolvedValue(null);

      await expect(service.finish(student, 'ss1')).rejects.toThrow(NotFoundException);
    });

    it('responde 409 ao pausar um treino já pausado', async () => {
      repository.pause.mockResolvedValue(false);
      repository.findById.mockResolvedValue(session({ pausedAt: now }));

      await expect(service.pause(student, 'ss1')).rejects.toThrow(
        'Só é possível pausar um treino em andamento',
      );
    });

    it('responde 409 ao retomar um treino que não está pausado', async () => {
      repository.resume.mockResolvedValue(false);
      repository.findById.mockResolvedValue(session());

      await expect(service.resume(student, 'ss1')).rejects.toThrow(
        'Só é possível retomar um treino pausado',
      );
    });

    it('responde 409 em qualquer transição de um treino finalizado', async () => {
      repository.pause.mockResolvedValue(false);
      repository.findById.mockResolvedValue(session({ finishedAt: now }));

      await expect(service.pause(student, 'ss1')).rejects.toThrow('Este treino já foi finalizado');
    });
  });

  describe('findHistory', () => {
    it('recusa período invertido', () => {
      expect(() => service.findHistory({ from: '2026-03-10', to: '2026-03-01' })).toThrow(
        BadRequestException,
      );
    });
  });
});
