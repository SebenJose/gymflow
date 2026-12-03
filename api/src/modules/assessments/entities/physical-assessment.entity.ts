import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

/** Avaliação física de um aluno, registrada pela equipe. */
@Entity('physical_assessments')
@Index('ix_physical_assessments_student_date', ['studentId', 'assessedOn'])
export class PhysicalAssessment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'student_id', type: 'uuid' })
  studentId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'student_id' })
  student: Relation<User>;

  /** Quem avaliou. Fica nulo se a conta for removida, sem apagar a avaliação do aluno. */
  @Column({ name: 'assessor_id', type: 'uuid', nullable: true })
  assessorId: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'assessor_id' })
  assessor: Relation<User> | null;

  /** Dia da avaliação (`YYYY-MM-DD`, dia da academia). */
  @Column({ name: 'assessed_on', type: 'date' })
  assessedOn: string;

  @Column({ name: 'weight_kg', type: 'real' })
  weightKg: number;

  @Column({ name: 'body_fat_percent', type: 'real', nullable: true })
  bodyFatPercent: number | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes: string | null;

  /** Data combinada para a próxima reavaliação, se houver. */
  @Column({ name: 'next_assessment_on', type: 'date', nullable: true })
  nextAssessmentOn: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

export type NewPhysicalAssessment = Pick<
  PhysicalAssessment,
  | 'studentId'
  | 'assessorId'
  | 'assessedOn'
  | 'weightKg'
  | 'bodyFatPercent'
  | 'notes'
  | 'nextAssessmentOn'
>;
