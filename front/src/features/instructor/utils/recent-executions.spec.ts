import { describe, expect, it } from 'vitest';
import { recentExecutions, RECENT_EXECUTIONS_LIMIT } from './recent-executions';

const TODAY = '2026-11-26';
const workouts = [
  { id: 'wa', exercises: [1, 2, 3, 4, 5, 6, 7, 8] },
  { id: 'wb', exercises: [1, 2, 3, 4, 5, 6, 7] },
];

function session(id: string, workoutId: string | null, startedAt: string, isOpen = false) {
  return {
    id,
    workoutId,
    workoutName: `Treino ${id}`,
    status: isOpen ? ('active' as const) : ('finished' as const),
    startedAt,
  };
}

function completion(workoutId: string, completedAt: string, notes: string | null = null) {
  return {
    workoutId,
    exerciseName: 'Leg press',
    notes,
    completedOn: completedAt.slice(0, 10),
    completedAt,
  };
}

describe('recentExecutions', () => {
  it('conta os exercícios do dia da sessão e marca a em andamento', () => {
    const result = recentExecutions(
      {
        sessions: [
          session('B', 'wb', '2026-11-23T13:00:00.000Z'),
          session('A', 'wa', '2026-11-26T10:42:00.000Z', true),
        ],
        completions: [
          completion('wa', '2026-11-26T10:50:00.000Z'),
          completion('wa', '2026-11-26T11:00:00.000Z'),
          completion('wa', '2026-11-26T11:10:00.000Z'),
          completion('wb', '2026-11-23T13:30:00.000Z', 'carga leve'),
          // Outro dia: não conta para a sessão de 23/11.
          completion('wb', '2026-11-20T13:30:00.000Z'),
        ],
        workouts,
      },
      TODAY,
    );

    expect(result).toEqual([
      {
        id: 'A',
        when: 'Hoje, 07:42',
        title: 'Treino A',
        detail: '3 de 8 exercícios · em andamento',
        isFinished: false,
      },
      {
        id: 'B',
        when: 'Seg, 23/11',
        title: 'Treino B',
        detail: '1 de 7 exercícios · Leg press: carga leve',
        isFinished: true,
      },
    ]);
  });

  it('sem a ficha (excluída), mostra só quantos exercícios foram feitos', () => {
    const [only] = recentExecutions(
      { sessions: [session('X', null, '2026-11-25T12:00:00.000Z')], completions: [], workouts },
      TODAY,
    );
    expect(only?.detail).toBe('0 exercícios');
    expect(only?.when).toBe('Ontem');
  });

  it(`mostra no máximo ${RECENT_EXECUTIONS_LIMIT}`, () => {
    const sessions = Array.from({ length: 8 }, (_, index) =>
      session(String(index), 'wa', `2026-11-1${index}T12:00:00.000Z`),
    );
    const result = recentExecutions({ sessions, completions: [], workouts }, TODAY);
    expect(result.map((item) => item.id)).toEqual(['7', '6', '5', '4', '3']);
  });
});
