import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from 'typeorm';
import { ExerciseCompletion } from './exercise-completion.entity.js';

/** Uma série feita pelo aluno ao concluir o exercício: repetições e carga reais. */
@Entity('completed_sets')
@Unique('uq_completed_sets_completion_number', ['completionId', 'setNumber'])
export class CompletedSet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'completion_id', type: 'uuid' })
  completionId: string;

  @ManyToOne(() => ExerciseCompletion, (completion) => completion.completedSets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'completion_id' })
  completion: Relation<ExerciseCompletion>;

  /** Começa em 1, na ordem em que as séries foram feitas. */
  @Column({ name: 'set_number', type: 'smallint' })
  setNumber: number;

  @Column({ type: 'integer' })
  reps: number;

  @Column({ name: 'load_kg', type: 'real', nullable: true })
  loadKg: number | null;
}

export type CompletedSetData = Pick<CompletedSet, 'reps' | 'loadKg'>;
