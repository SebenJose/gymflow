import type { WorkoutSession } from '../entities/workout-session.entity.js';
import { sessionDurationSeconds, sessionStatus, type SessionStatus } from '../session-status.js';

/**
 * Treino em aberto não tem duração fechada: o front calcula o cronômetro com `startedAt`,
 * `pausedSeconds` e `pausedAt`.
 */
export class SessionResponseDto {
  readonly id: string;
  readonly studentId: string;
  readonly workoutId: string | null;
  readonly workoutName: string;
  readonly status: SessionStatus;
  readonly startedAt: Date;
  readonly pausedAt: Date | null;
  readonly pausedSeconds: number;
  readonly finishedAt: Date | null;
  readonly durationSeconds: number | null;

  constructor(session: WorkoutSession) {
    this.id = session.id;
    this.studentId = session.studentId;
    this.workoutId = session.workoutId;
    this.workoutName = session.workoutName;
    this.status = sessionStatus(session);
    this.startedAt = session.startedAt;
    this.pausedAt = session.pausedAt;
    this.pausedSeconds = session.pausedSeconds;
    this.finishedAt = session.finishedAt;
    this.durationSeconds = sessionDurationSeconds(session);
  }
}
