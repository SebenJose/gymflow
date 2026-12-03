import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import type { WorkoutSession } from './entities/workout-session.entity.js';
import { type SessionFilter, SessionsRepository } from './sessions.repository.js';
import { WorkoutsService } from './workouts.service.js';

const SESSION_NOT_FOUND = 'Treino não encontrado';
const ALREADY_OPEN = 'Você já tem um treino em andamento. Finalize-o antes de começar outro';
const NOT_ACTIVE = 'Só é possível pausar um treino em andamento';
const NOT_PAUSED = 'Só é possível retomar um treino pausado';
const ALREADY_FINISHED = 'Este treino já foi finalizado';
const INVALID_RANGE = 'A data inicial não pode ser depois da data final';

type Transition = 'pause' | 'resume' | 'finish';

const TRANSITION_CONFLICT: Record<Transition, string> = {
  pause: NOT_ACTIVE,
  resume: NOT_PAUSED,
  finish: ALREADY_FINISHED,
};

/** Início, pausas e fim de um treino. Cada aluno tem no máximo um treino em aberto. */
@Injectable()
export class SessionsService {
  constructor(
    private readonly sessionsRepository: SessionsRepository,
    private readonly workoutsService: WorkoutsService,
    private readonly clock: Clock,
  ) {}

  async start(student: AuthUser, workoutId: string): Promise<WorkoutSession> {
    // Ficha de outro aluno responde 404 aqui.
    const workout = await this.workoutsService.findOne(student, workoutId);
    try {
      return await this.sessionsRepository.create({
        studentId: student.id,
        workoutId: workout.id,
        workoutName: workout.name,
        startedAt: this.clock.now(),
      });
    } catch (error) {
      throw isUniqueViolation(error) ? new ConflictException(ALREADY_OPEN) : error;
    }
  }

  /** Treino em aberto (em andamento ou pausado) do aluno, ou `null` se não houver. */
  async findOpen(student: AuthUser): Promise<WorkoutSession | null> {
    return this.sessionsRepository.findOpen(student.id);
  }

  pause(student: AuthUser, sessionId: string): Promise<WorkoutSession> {
    return this.transition(student, sessionId, 'pause');
  }

  resume(student: AuthUser, sessionId: string): Promise<WorkoutSession> {
    return this.transition(student, sessionId, 'resume');
  }

  finish(student: AuthUser, sessionId: string): Promise<WorkoutSession> {
    return this.transition(student, sessionId, 'finish');
  }

  findHistory(filter: SessionFilter): Promise<WorkoutSession[]> {
    if (filter.from !== undefined && filter.to !== undefined && filter.from > filter.to) {
      throw new BadRequestException(INVALID_RANGE);
    }
    return this.sessionsRepository.findAll(filter);
  }

  // O UPDATE condicional decide; a leitura depois só explica o motivo quando nada mudou.
  private async transition(
    student: AuthUser,
    sessionId: string,
    transition: Transition,
  ): Promise<WorkoutSession> {
    const changed = await this.sessionsRepository[transition](
      sessionId,
      student.id,
      this.clock.now(),
    );
    const session = await this.sessionsRepository.findById(sessionId);
    if (session === null || session.studentId !== student.id) {
      throw new NotFoundException(SESSION_NOT_FOUND);
    }
    if (!changed) {
      throw new ConflictException(
        session.finishedAt === null ? TRANSITION_CONFLICT[transition] : ALREADY_FINISHED,
      );
    }
    return session;
  }
}
