import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PlanStatus } from '../plan-status.js';

/** O índice único parcial garante no banco que só um plano é o "Mais popular". */
@Entity('plans')
@Index('uq_plans_featured', ['isFeatured'], { unique: true, where: '"is_featured"' })
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 80, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null;

  /** Valor da mensalidade em centavos, para não ter erro de arredondamento. */
  @Column({ name: 'monthly_price_cents', type: 'integer' })
  monthlyPriceCents: number;

  @Column({ name: 'duration_months', type: 'integer' })
  durationMonths: number;

  /** Fora de `active`, o plano não aparece para contratação, mas mantém as matrículas existentes. */
  @Column({ type: 'enum', enum: PlanStatus, enumName: 'plan_status', default: PlanStatus.Active })
  status: PlanStatus;

  /** Itens do card de planos, na ordem em que aparecem. */
  @Column({ type: 'varchar', length: 80, array: true, default: () => "'{}'" })
  benefits: string[];

  /** Destaque "Mais popular", escolhido pelo admin. */
  @Column({ name: 'is_featured', default: false })
  isFeatured: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
