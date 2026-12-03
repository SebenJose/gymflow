import { describe, expect, it } from 'vitest';
import type { Completion } from '@/features/workouts';
import { buildRecentActivity } from './recent-activity';

const TODAY = '2026-03-10';

function completion(overrides: Partial<Completion>): Completion {
  return {
    id: 'c1',
    studentId: 's1',
    workoutId: 'w1',
    exerciseId: 'e1',
    workoutName: 'Treino C',
    exerciseName: 'Agachamento',
    sets: 4,
    reps: 10,
    loadKg: 40,
    completedSets: [],
    notes: null,
    completedOn: TODAY,
    completedAt: '2026-03-10T10:00:00.000Z',
    ...overrides,
  };
}

describe('buildRecentActivity', () => {
  it('junta os exercícios do treino do dia em uma atividade', () => {
    const [item] = buildRecentActivity(
      [],
      [completion({ id: 'c1' }), completion({ id: 'c2', exerciseId: 'e2' })],
      TODAY,
    );

    expect(item).toMatchObject({ title: 'Treino C', subtitle: '2 exercícios concluídos' });
  });

  it('mostra o comentário mais recente do aluno no treino do dia', () => {
    const [item] = buildRecentActivity(
      [],
      [
        completion({ id: 'c1', exerciseName: 'Leg press', notes: 'Carga leve' }),
        completion({
          id: 'c2',
          exerciseName: 'Stiff',
          notes: 'Dor na lombar',
          completedAt: '2026-03-10T10:20:00.000Z',
        }),
        completion({ id: 'c3', completedAt: '2026-03-10T10:30:00.000Z' }),
      ],
      TODAY,
    );

    expect(item?.subtitle).toBe('3 exercícios concluídos · Stiff: “Dor na lombar”');
  });
});
