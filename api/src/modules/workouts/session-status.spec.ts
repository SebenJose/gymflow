import type { WorkoutSession } from './entities/workout-session.entity.js';
import { sessionDurationSeconds, sessionStatus } from './session-status.js';

const startedAt = new Date('2026-03-10T12:00:00Z');

function session(overrides: Partial<WorkoutSession>): WorkoutSession {
  // Só os campos de tempo importam para estas funções.
  return {
    startedAt,
    pausedAt: null,
    pausedSeconds: 0,
    finishedAt: null,
    ...overrides,
  } as WorkoutSession;
}

describe('sessionStatus', () => {
  it('distingue em andamento, pausado e finalizado', () => {
    expect(sessionStatus(session({}))).toBe('active');
    expect(sessionStatus(session({ pausedAt: startedAt }))).toBe('paused');
    expect(sessionStatus(session({ finishedAt: startedAt }))).toBe('finished');
  });
});

describe('sessionDurationSeconds', () => {
  it('é nula enquanto o treino está aberto', () => {
    expect(sessionDurationSeconds(session({}))).toBeNull();
  });

  it('desconta as pausas do tempo entre início e fim', () => {
    const finishedAt = new Date('2026-03-10T12:50:00Z');

    expect(sessionDurationSeconds(session({ finishedAt, pausedSeconds: 600 }))).toBe(2400);
  });
});
