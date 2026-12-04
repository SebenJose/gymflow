import { describe, expect, it } from 'vitest';
import { recentExecutions, RECENT_EXECUTIONS_LIMIT } from './recent-executions';

const TODAY = '2026-11-26';
const ids = (count: number, prefix: string): { id: string }[] =>
  Array.from({ length: count }, (_, index) => ({ id: `${prefix}${index + 1}` }));
const workouts = [
  { id: 'wa', exercises: ids(8, 'a') },
  { id: 'wb', exercises: ids(7, 'b') },
];

function session(
  id: string,
  workoutId: string | null,
  startedAt: string,
  finishedAt: string | null = null,
) {
  return {
    id,
    workoutId,
    workoutName: `Treino ${id}`,
    status: finishedAt === null ? ('active' as const) : ('finished' as const),
    startedAt,
    finishedAt,
  };
}

function completion(
  workoutId: string,
  exerciseId: string,
  completedAt: string,
  notes: string | null = null,
) {
  return { workoutId, workoutName: 'x', exerciseId, exerciseName: 'Leg press', notes, completedAt };
}

describe('recentExecutions', () => {
  it('conta os exercícios feitos durante a sessão e marca a em andamento', () => {
    const result = recentExecutions(
      {
        sessions: [
          session('B', 'wb', '2026-11-23T13:00:00.000Z', '2026-11-23T14:00:00.000Z'),
          session('A', 'wa', '2026-11-26T10:42:00.000Z'),
        ],
        completions: [
          completion('wa', 'a1', '2026-11-26T10:50:00.000Z'),
          completion('wa', 'a2', '2026-11-26T11:00:00.000Z'),
          completion('wa', 'a3', '2026-11-26T11:10:00.000Z'),
          completion('wb', 'b1', '2026-11-23T13:30:00.000Z', 'carga leve'),
          // Depois do fim da sessão B: não conta.
          completion('wb', 'b2', '2026-11-23T18:30:00.000Z'),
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
        status: 'open',
      },
      {
        id: 'B',
        when: 'Seg, 23/11',
        title: 'Treino B',
        detail: '1 de 7 exercícios · Leg press: carga leve',
        status: 'finished',
      },
    ]);
  });

  it('não conta exercício que saiu da ficha nem repetido, e sessão antiga aberta não está em andamento', () => {
    const [only] = recentExecutions(
      {
        sessions: [session('A', 'wa', '2026-11-20T12:00:00.000Z')],
        completions: [
          completion('wa', 'a1', '2026-11-20T12:10:00.000Z'),
          completion('wa', 'a1', '2026-11-20T12:20:00.000Z'),
          completion('wa', 'removido', '2026-11-20T12:30:00.000Z'),
          // Dias depois, sem sessão: não conta para a sessão aberta de 20/11.
          completion('wa', 'a2', '2026-11-22T12:00:00.000Z'),
        ],
        workouts,
      },
      TODAY,
    );
    expect(only?.detail).toBe('1 de 8 exercícios · não finalizado');
    expect(only?.status).toBe('abandoned');
  });

  it('sem a ficha (excluída), mostra só quantos exercícios foram feitos', () => {
    const [only] = recentExecutions(
      {
        sessions: [session('X', null, '2026-11-25T12:00:00.000Z', '2026-11-25T13:00:00.000Z')],
        completions: [],
        workouts,
      },
      TODAY,
    );
    expect(only?.detail).toBe('0 exercícios');
    expect(only?.when).toBe('Ontem');
  });

  it(`mostra no máximo ${RECENT_EXECUTIONS_LIMIT}`, () => {
    const sessions = Array.from({ length: 8 }, (_, index) =>
      session(
        String(index),
        'wa',
        `2026-11-1${index}T12:00:00.000Z`,
        `2026-11-1${index}T13:00:00.000Z`,
      ),
    );
    const result = recentExecutions({ sessions, completions: [], workouts }, TODAY);
    expect(result.map((item) => item.id)).toEqual(['7', '6', '5', '4', '3']);
  });
});
