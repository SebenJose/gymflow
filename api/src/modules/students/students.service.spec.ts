import { NotFoundException } from '@nestjs/common';
import type { Clock } from '../../common/clock/clock.js';
import type { StudentOverview } from './student-overview.js';
import { toStudentOverview } from './student-overview-row.js';
import type { StudentsRepository } from './students.repository.js';
import { RECENT_TRAINING_WINDOW_DAYS, StudentsService } from './students.service.js';

const overview: StudentOverview = {
  id: 's1',
  name: 'Ana',
  email: 'ana@gymflow.dev',
  isActive: true,
  birthDate: null,
  monthlyWorkoutGoal: null,
  planName: null,
  subscriptionStatus: null,
  workoutCount: 0,
  workoutsUpdatedAt: null,
  lastTrainedAt: null,
  recentTrainingDays: 0,
};

describe('StudentsService', () => {
  const repository = { findOverviews: vi.fn<StudentsRepository['findOverviews']>() };
  const clock: Clock = { now: () => new Date('2026-03-10T12:00:00Z'), today: () => '2026-03-10' };
  // O mock cobre só o método que o service chama.
  const service = new StudentsService(repository as unknown as StudentsRepository, clock);
  const window = { today: '2026-03-10', days: RECENT_TRAINING_WINDOW_DAYS };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lista os alunos com a janela de 30 dias contada a partir de hoje', async () => {
    repository.findOverviews.mockResolvedValue([overview]);

    await expect(service.findAll()).resolves.toEqual([overview]);
    expect(repository.findOverviews).toHaveBeenCalledWith(window);
  });

  it('devolve o resumo de um aluno', async () => {
    repository.findOverviews.mockResolvedValue([overview]);

    await expect(service.findOne('s1')).resolves.toBe(overview);
    expect(repository.findOverviews).toHaveBeenCalledWith(window, 's1');
  });

  it('responde 404 quando não há aluno com o id', async () => {
    repository.findOverviews.mockResolvedValue([]);

    await expect(service.findOne('x')).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('toStudentOverview', () => {
  const row = {
    id: 's1',
    name: 'Ana',
    email: 'ana@gymflow.dev',
    is_active: true,
    birth_date: '1997-03-14',
    monthly_workout_goal: 12,
    plan_name: 'Mensal',
    subscription_status: 'active',
    workout_count: 2,
    workouts_updated_at: new Date('2026-03-01T10:00:00Z'),
    last_trained_at: null,
    recent_training_days: 0,
  };

  it('converte a linha do banco', () => {
    expect(toStudentOverview(row)).toMatchObject({
      planName: 'Mensal',
      subscriptionStatus: 'active',
      workoutCount: 2,
      lastTrainedAt: null,
      birthDate: '1997-03-14',
      monthlyWorkoutGoal: 12,
    });
  });

  it('aceita aluno sem data de nascimento e sem meta', () => {
    expect(
      toStudentOverview({ ...row, birth_date: null, monthly_workout_goal: null }),
    ).toMatchObject({ birthDate: null, monthlyWorkoutGoal: null });
  });

  it('recusa campo com tipo inesperado', () => {
    expect(() => toStudentOverview({ ...row, workout_count: '2' })).toThrow();
    expect(() => toStudentOverview({ ...row, subscription_status: 'x' })).toThrow();
  });
});
