import type { WorkoutSession } from './entities/workout-session.entity.js';

export type SessionStatus = 'active' | 'paused' | 'finished';

export function sessionStatus(session: WorkoutSession): SessionStatus {
  if (session.finishedAt !== null) return 'finished';
  return session.pausedAt === null ? 'active' : 'paused';
}

const MS_PER_SECOND = 1000;

/** Tempo de treino sem as pausas, em segundos. Só existe depois de finalizado. */
export function sessionDurationSeconds(session: WorkoutSession): number | null {
  if (session.finishedAt === null) return null;
  const elapsed = (session.finishedAt.getTime() - session.startedAt.getTime()) / MS_PER_SECOND;
  return Math.max(0, Math.round(elapsed) - session.pausedSeconds);
}
