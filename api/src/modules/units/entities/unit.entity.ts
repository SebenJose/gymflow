import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Unidade (filial) da academia. O índice parcial garante, no banco, uma única unidade padrão;
 * o CHECK impede que a padrão fique desativada, mesmo com duas alterações simultâneas.
 */
@Entity('units')
@Unique('uq_units_name', ['name'])
@Index('uq_units_default', ['isDefault'], { unique: true, where: '"is_default" = true' })
@Check('chk_units_default_active', 'NOT "is_default" OR "is_active"')
export class Unit {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'pk_units' })
  id: string;

  @Column({ length: 80 })
  name: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  address: string | null;

  /** Unidade inativa não recebe aulas, matrículas nem instrutores novos, mas mantém o histórico. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  /** Unidade usada quando a aula ou a matrícula não informa uma. */
  @Column({ name: 'is_default', default: false })
  isDefault: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
