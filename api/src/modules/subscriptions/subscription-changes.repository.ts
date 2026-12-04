import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, MoreThan, Not } from 'typeorm';
import { insertWithInvoices, lockActiveUnit } from './enrollment-writes.js';
import { Invoice, type NewInvoice } from './entities/invoice.entity.js';
import { type NewSubscription, Subscription } from './entities/subscription.entity.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';

/** Matrícula que deixa o plano: as mensalidades que vencem depois de `today` são canceladas. */
export type PlanChange = { id: string; changedAt: Date; today: string };

export type PlanReplacement =
  | { outcome: 'replaced'; id: string }
  | { outcome: 'already-cancelled' }
  | { outcome: 'inactive-unit' };

/** Cancelamento pelo aluno: o acesso vai até `accessUntil`; nada vence depois de `today`. */
export type PeriodEndCancellation = PlanChange & { accessUntil: string };

/** Escritas da troca e do cancelamento pelo aluno, cada uma numa transação. */
@Injectable()
export class SubscriptionChangesRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /**
   * Troca de plano numa transação: encerra a matrícula atual (se ainda não estiver cancelada),
   * cancela as mensalidades que vencem depois de hoje (o mês corrente continua cobrado pelo preço
   * atual, pago ou não) e cria a nova matrícula. Encerrar antes de inserir mantém o índice de uma matrícula aberta por aluno.
   */
  async replacePlan(
    current: PlanChange,
    data: NewSubscription,
    invoices: NewInvoice[],
  ): Promise<PlanReplacement> {
    return this.dataSource.transaction(async (manager) => {
      if (!(await lockActiveUnit(manager, data.unitId))) {
        return { outcome: 'inactive-unit' };
      }
      const closed = await manager.update(
        Subscription,
        { id: current.id, status: Not(SubscriptionStatus.Cancelled) },
        { status: SubscriptionStatus.Cancelled, cancelledAt: current.changedAt },
      );
      if ((closed.affected ?? 0) === 0) {
        return { outcome: 'already-cancelled' };
      }
      await manager.update(
        Invoice,
        {
          subscriptionId: current.id,
          status: InvoiceStatus.Pending,
          dueDate: MoreThan(current.today),
        },
        { status: InvoiceStatus.Cancelled },
      );
      const id = await insertWithInvoices(
        manager,
        { ...data, previousSubscriptionId: current.id },
        invoices,
      );
      return { outcome: 'replaced', id };
    });
  }

  /**
   * Cancela a matrícula só se ela ainda estiver ativa (checado no próprio UPDATE) e as
   * mensalidades que vencem depois de hoje; a do mês corrente continua cobrada. Retorna se cancelou.
   */
  async cancelAtPeriodEnd({
    id,
    changedAt,
    today,
    accessUntil,
  }: PeriodEndCancellation): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const result = await manager.update(
        Subscription,
        { id, status: SubscriptionStatus.Active },
        { status: SubscriptionStatus.Cancelled, cancelledAt: changedAt, accessUntil },
      );
      if ((result.affected ?? 0) === 0) {
        return false;
      }
      await manager.update(
        Invoice,
        { subscriptionId: id, status: InvoiceStatus.Pending, dueDate: MoreThan(today) },
        { status: InvoiceStatus.Cancelled },
      );
      return true;
    });
  }
}
