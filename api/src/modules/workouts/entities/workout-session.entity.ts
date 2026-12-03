import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Workout } from './workout.entity.js';

/**
 * Execução de uma ficha pelo aluno: início, pausas e fim. Guarda o nome da ficha para o histórico
 * não mudar quando ela for editada ou removida. O índice único parcial garante no banco que cada
 * aluno tem no máximo um treino em aberto.
 */
@Entity('workout_sessions')
@Index('uq_workout_sessions_open_per_student', ['studentId'], {
  unique: true,
  where: '"finished_at" IS NULL',
})
export class WorkoutSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'student_id', type: 'uuid' })
  studentId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'student_id' })
  student: Relation<User>;

  @Column({ name: 'workout_id', type: 'uuid', nullable: true })
  workoutId: string | null;

  @ManyToOne(() => Workout, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'workout_id' })
  workout: Relation<Workout> | null;

  @Column({ name: 'workout_name', length: 80 })
  workoutName: string;

  @Column({ name: 'started_at', type: 'timestamptz' })
  startedAt: Date;

  /** Preenchido enquanto o treino está pausado. */
  @Column({ name: 'paused_at', type: 'timestamptz', nullable: true })
  pausedAt: Date | null;

  /** Soma das pausas já encerradas, em segundos. */
  @Column({ name: 'paused_seconds', type: 'integer', default: 0 })
  pausedSeconds: number;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;
}

export type NewWorkoutSession = Pick<
  WorkoutSession,
  'studentId' | 'workoutId' | 'workoutName' | 'startedAt'
>;
