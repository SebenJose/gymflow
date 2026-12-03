import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Plan } from '../../plans/entities/plan.entity.js';
import { Unit } from '../../units/entities/unit.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { SubscriptionStatus } from '../subscription-status.js';
import { Invoice } from './invoice.entity.js';

/**
 * Matrícula de um aluno em um plano.
 * O índice parcial garante, no banco, no máximo uma matrícula ativa ou suspensa por aluno,
 * mesmo com duas contratações simultâneas.
 */
@Entity('subscriptions')
@Index('idx_subscriptions_unit', ['unitId'])
@Index('uq_subscriptions_open_per_student', ['studentId'], {
  unique: true,
  where: `"status" IN ('active', 'suspended')`,
})
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'student_id', type: 'uuid' })
  studentId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'student_id' })
  student: Relation<User>;

  @Column({ name: 'plan_id', type: 'uuid' })
  planId: string;

  /** RESTRICT: plano com matrícula não pode ser apagado, só desativado. */
  @ManyToOne(() => Plan, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'plan_id' })
  plan: Relation<Plan>;

  @Column({ name: 'unit_id', type: 'uuid' })
  unitId: string;

  /** RESTRICT: unidade com matrícula não pode ser apagada, só desativada. */
  @ManyToOne(() => Unit, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'unit_id', foreignKeyConstraintName: 'fk_subscriptions_unit' })
  unit: Relation<Unit>;

  @Column({ type: 'enum', enum: SubscriptionStatus, enumName: 'subscription_status' })
  status: SubscriptionStatus;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  /** Valor contratado; mudar o preço do plano depois não altera matrículas existentes. */
  @Column({ name: 'monthly_price_cents', type: 'integer' })
  monthlyPriceCents: number;

  /** Quando foi cancelada; o resumo do admin conta as canceladas nos últimos 30 dias. */
  @Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true })
  cancelledAt: Date | null;

  /** Cancelada pelo aluno: o acesso continua até este dia (véspera do próximo vencimento). */
  @Column({ name: 'access_until', type: 'date', nullable: true })
  accessUntil: string | null;

  /**
   * Matrícula encerrada pela troca de plano que criou esta; nula numa contratação. Os relatórios
   * usam para não contar troca como matrícula nova.
   */
  @Column({ name: 'previous_subscription_id', type: 'uuid', nullable: true })
  previousSubscriptionId: string | null;

  @ManyToOne(() => Subscription, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({
    name: 'previous_subscription_id',
    foreignKeyConstraintName: 'fk_subscriptions_previous',
  })
  previousSubscription: Relation<Subscription> | null;

  @OneToMany(() => Invoice, (invoice) => invoice.subscription)
  invoices: Relation<Invoice[]>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

export type NewSubscription = Pick<
  Subscription,
  'studentId' | 'planId' | 'unitId' | 'status' | 'startDate' | 'endDate' | 'monthlyPriceCents'
> &
  Partial<Pick<Subscription, 'previousSubscriptionId'>>;
