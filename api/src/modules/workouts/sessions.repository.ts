import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, type Repository } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { BUSINESS_TIME_ZONE } from '../../common/clock/clock.js';
import { type NewWorkoutSession, WorkoutSession } from './entities/workout-session.entity.js';

export type SessionFilter = {
  studentId?: string;
  from?: string;
  to?: string;
};

// Pausa em andamento, em segundos inteiros, até o instante `:now`.
const OPEN_PAUSE_SECONDS = `COALESCE(EXTRACT(EPOCH FROM (CAST(:now AS timestamptz) - paused_at)), 0)::int`;

/**
 * As transições são UPDATEs condicionais: a condição e a escrita acontecem no mesmo comando, então
 * dois cliques simultâneos (ou dois aparelhos) não pausam nem finalizam o mesmo treino duas vezes.
 * Cada método retorna se a linha mudou.
 */
@Injectable()
export class SessionsRepository {
  constructor(
    @InjectRepository(WorkoutSession)
    private readonly repository: Repository<WorkoutSession>,
  ) {}

  create(data: NewWorkoutSession): Promise<WorkoutSession> {
    return this.repository.save(this.repository.create(data));
  }

  findById(id: string): Promise<WorkoutSession | null> {
    return this.repository.findOneBy({ id });
  }

  findOpen(studentId: string): Promise<WorkoutSession | null> {
    return this.repository.findOneBy({ studentId, finishedAt: IsNull() });
  }

  findAll(filter: SessionFilter): Promise<WorkoutSession[]> {
    const query = this.repository
      .createQueryBuilder('session')
      .orderBy('session.startedAt', 'DESC');
    const startDay = '(session.startedAt AT TIME ZONE :timeZone)::date';
    query.setParameter('timeZone', BUSINESS_TIME_ZONE);
    if (filter.studentId !== undefined) {
      query.andWhere('session.studentId = :studentId', { studentId: filter.studentId });
    }
    if (filter.from !== undefined) {
      query.andWhere(`${startDay} >= :from`, { from: filter.from });
    }
    if (filter.to !== undefined) {
      query.andWhere(`${startDay} <= :to`, { to: filter.to });
    }
    return query.getMany();
  }

  pause(id: string, studentId: string, now: Date): Promise<boolean> {
    return this.transition(id, studentId, { pausedAt: () => ':now' }, 'paused_at IS NULL', now);
  }

  resume(id: string, studentId: string, now: Date): Promise<boolean> {
    return this.transition(
      id,
      studentId,
      { pausedSeconds: () => `paused_seconds + ${OPEN_PAUSE_SECONDS}`, pausedAt: null },
      'paused_at IS NOT NULL',
      now,
    );
  }

  /** Uma pausa em andamento entra na soma antes de fechar o treino. */
  finish(id: string, studentId: string, now: Date): Promise<boolean> {
    return this.transition(
      id,
      studentId,
      {
        pausedSeconds: () => `paused_seconds + ${OPEN_PAUSE_SECONDS}`,
        pausedAt: null,
        finishedAt: () => ':now',
      },
      'TRUE',
      now,
    );
  }

  private async transition(
    id: string,
    studentId: string,
    changes: QueryDeepPartialEntity<WorkoutSession>,
    condition: string,
    now: Date,
  ): Promise<boolean> {
    const result = await this.repository
      .createQueryBuilder()
      .update(WorkoutSession)
      .set(changes)
      .where('id = :id AND student_id = :studentId AND finished_at IS NULL', { id, studentId })
      .andWhere(condition)
      .setParameter('now', now)
      .execute();
    return (result.affected ?? 0) > 0;
  }
}
