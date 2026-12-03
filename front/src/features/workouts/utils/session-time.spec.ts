import { describe, expect, it } from 'vitest';
import type { Session } from '../schemas/session-schema';
import { elapsedSeconds, formatClock, formatDuration } from './session-time';

const START = '2026-03-10T12:00:00.000Z';
const START_MS = Date.parse(START);

function session(overrides: Partial<Session>): Session {
  return {
    id: 'ss1',
    studentId: 's1',
    workoutId: 'w1',
    workoutName: 'Treino A',
    status: 'active',
    startedAt: START,
    pausedAt: null,
    pausedSeconds: 0,
    finishedAt: null,
    durationSeconds: null,
    ...overrides,
  };
}

describe('elapsedSeconds', () => {
  it('conta até agora, sem as pausas encerradas', () => {
    expect(elapsedSeconds(session({ pausedSeconds: 60 }), START_MS + 600_000)).toBe(540);
  });

  it('para no início da pausa em andamento', () => {
    const paused = session({ status: 'paused', pausedAt: '2026-03-10T12:05:00.000Z' });

    expect(elapsedSeconds(paused, START_MS + 3_600_000)).toBe(300);
  });

  it('usa a duração da API quando finalizada', () => {
    expect(elapsedSeconds(session({ durationSeconds: 2700 }), START_MS)).toBe(2700);
  });
});

describe('formatClock', () => {
  it('mostra minutos e segundos, e as horas só quando passa de uma', () => {
    expect(formatClock(462)).toBe('07:42');
    expect(formatClock(4062)).toBe('1:07:42');
  });
});

describe('formatDuration', () => {
  it('arredonda para minutos inteiros', () => {
    expect(formatDuration(2700)).toBe('45 min');
    expect(formatDuration(3900)).toBe('1 h 05 min');
    expect(formatDuration(30)).toBe('menos de 1 min');
  });
});
