import { describe, expect, it } from 'vitest';
import type { Completion, Session } from '@/features/workouts';
import type { AttendedClass } from '../schemas/attendance-schema';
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

function session(overrides: Partial<Session>): Session {
  return {
    id: 'ss1',
    studentId: 's1',
    workoutId: 'w1',
    workoutName: 'Treino C',
    status: 'finished',
    // 09:30 em São Paulo: o mesmo dia da academia das conclusões.
    startedAt: '2026-03-10T12:30:00.000Z',
    pausedAt: null,
    pausedSeconds: 0,
    finishedAt: '2026-03-10T13:15:00.000Z',
    durationSeconds: 2700,
    ...overrides,
  };
}

function spinningClass(): AttendedClass {
  return {
    id: 'b1',
    attended: true,
    class: {
      id: 'k1',
      name: 'Spinning',
      startsAt: '2026-03-09T21:30:00.000Z',
      instructor: { id: 'i1', name: 'Rafael Souza' },
      room: 'Sala 2',
    },
  };
}

describe('buildRecentActivity', () => {
  it('junta os exercícios do treino do dia em uma atividade', () => {
    const [item] = buildRecentActivity(
      {
        classes: [],
        completions: [completion({ id: 'c1' }), completion({ id: 'c2', exerciseId: 'e2' })],
        sessions: [],
      },
      TODAY,
    );

    expect(item).toMatchObject({ title: 'Treino C', subtitle: '2 exercícios concluídos' });
  });

  it('mostra o comentário mais recente do aluno no treino do dia', () => {
    const [item] = buildRecentActivity(
      {
        classes: [],
        completions: [
          completion({ id: 'c1', exerciseName: 'Leg press', notes: 'Carga leve' }),
          completion({
            id: 'c2',
            exerciseName: 'Stiff',
            notes: 'Dor na lombar',
            completedAt: '2026-03-10T10:20:00.000Z',
          }),
          completion({ id: 'c3', completedAt: '2026-03-10T10:30:00.000Z' }),
        ],
        sessions: [],
      },
      TODAY,
    );

    expect(item?.subtitle).toBe('3 exercícios concluídos · Stiff: “Dor na lombar”');
  });

  it('mostra o tempo de treino do dia, somando os treinos finalizados da ficha', () => {
    const [item] = buildRecentActivity(
      {
        classes: [],
        completions: [completion({})],
        sessions: [session({}), session({ id: 'ss2', durationSeconds: 600 })],
      },
      TODAY,
    );

    expect(item?.subtitle).toBe('1 exercício concluído · 55 min');
  });

  it('marca o dia como em andamento enquanto há um treino aberto', () => {
    const [item] = buildRecentActivity(
      {
        classes: [],
        completions: [completion({})],
        sessions: [session({ status: 'active', finishedAt: null, durationSeconds: null })],
      },
      TODAY,
    );

    expect(item?.subtitle).toBe('1 exercício concluído · em andamento');
  });

  it('não junta o treino de outra ficha', () => {
    const [item] = buildRecentActivity(
      { classes: [], completions: [completion({})], sessions: [session({ workoutId: 'w2' })] },
      TODAY,
    );

    expect(item?.subtitle).toBe('1 exercício concluído');
  });

  it('mostra a aula com a sala e o primeiro nome do instrutor, como no protótipo', () => {
    const [item] = buildRecentActivity(
      {
        classes: [spinningClass()],
        completions: [],
        sessions: [],
      },
      TODAY,
    );

    expect(item?.title).toBe('Aula de Spinning');
    expect(item?.subtitle).toBe('Sala 2 · Rafael · Presença confirmada');
  });
});
