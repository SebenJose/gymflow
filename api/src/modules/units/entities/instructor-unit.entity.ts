import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Unit } from './unit.entity.js';

const PRIMARY_KEY_NAME = 'pk_instructor_units';

/** Unidades em que cada instrutor atua (N:N). A chave primária composta impede repetição. */
@Entity('instructor_units')
@Index('idx_instructor_units_unit', ['unitId'])
export class InstructorUnit {
  @PrimaryColumn({
    name: 'instructor_id',
    type: 'uuid',
    primaryKeyConstraintName: PRIMARY_KEY_NAME,
  })
  instructorId: string;

  @PrimaryColumn({ name: 'unit_id', type: 'uuid', primaryKeyConstraintName: PRIMARY_KEY_NAME })
  unitId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'instructor_id', foreignKeyConstraintName: 'fk_instructor_units_instructor' })
  instructor: Relation<User>;

  @ManyToOne(() => Unit, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'unit_id', foreignKeyConstraintName: 'fk_instructor_units_unit' })
  unit: Relation<Unit>;
}
