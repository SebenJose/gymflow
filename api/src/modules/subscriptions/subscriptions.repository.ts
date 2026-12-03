import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, MoreThan, Not, type SelectQueryBuilder } from 'typeorm';
import { insertWithInvoices, lockActiveUnit } from './enrollment-writes.js';
import { Invoice, type NewInvoice } from './entities/invoice.entity.js';
import { type NewSubscription, Subscription } from './entities/subscription.entity.js';
import {
  applyFilter,
  situationParameters,
  SITUATION_CONDITIONS,
  SUBSCRIPTION_ALIAS,
  type SubscriptionFilter,
} from './subscription-filters.js';
import { type BillingCutoffs, SubscriptionSituation } from './subscription-situation.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';

export type { SubscriptionFilter } from './subscription-filters.js';

export type PageRequest = { page: number; pageSize: number };

/** Contagens dos cartões do topo da tela de matrículas. */
export type SubscriptionSummary = {
  active: number;
  pending: number;
  overdue: number;
  cancelledRecently: number;
};

const SUMMARY_FIELDS = ['active', 'pending', 'overdue', 'cancelledRecently'] as const;

const WITH_DETAILS = { plan: true, student: true, unit: true, invoices: true } as const;
const ORDER_DETAILS = { createdAt: 'DESC', invoices: { dueDate: 'ASC' } } as const;

/** Matrícula que deixa o plano: as mensalidades que vencem depois de `today` são canceladas. */
export type PlanChange = { id: string; changedAt: Date; today: string };

export type PlanReplacement =
  | { outcome: 'replaced'; id: string }
  | { outcome: 'already-cancelled' }
  | { outcome: 'inactive-unit' };

@Injectable()
export class SubscriptionsRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  findById(id: string): Promise<Subscription | null> {
    return this.dataSource.getRepository(Subscription).findOne({
      where: { id },
      relations: WITH_DETAILS,
      order: ORDER_DETAILS,
    });
  }

  /** Matrículas do aluno, sem relações: usado só para checar situação e vigência. */
  findByStudent(studentId: string): Promise<Subscription[]> {
    return this.dataSource.getRepository(Subscription).findBy({ studentId });
  }

  findAll(filter: SubscriptionFilter, cutoffs: BillingCutoffs): Promise<Subscription[]> {
    return applyFilter(this.withDetails(), filter, cutoffs).getMany();
  }

  /**
   * Uma página da lista filtrada e o total. Conta e escolhe os ids da página sem o join das
   * mensalidades (que multiplica as linhas) e só então carrega os detalhes desses ids.
   */
  async findPage(
    filter: SubscriptionFilter,
    cutoffs: BillingCutoffs,
    { page, pageSize }: PageRequest,
  ): Promise<[Subscription[], number]> {
    const matching = applyFilter(
      this.dataSource
        .getRepository(Subscription)
        .createQueryBuilder(SUBSCRIPTION_ALIAS)
        .innerJoin(`${SUBSCRIPTION_ALIAS}.student`, 'student'),
      filter,
      cutoffs,
    );
    const total = await matching.clone().getCount();
    const pageRows = await matching
      .select(`${SUBSCRIPTION_ALIAS}.id`)
      .orderBy(`${SUBSCRIPTION_ALIAS}.createdAt`, 'DESC')
      .addOrderBy(`${SUBSCRIPTION_ALIAS}.id`, 'ASC')
      .offset((page - 1) * pageSize)
      .limit(pageSize)
      .getMany();
    const ids = pageRows.map((row) => row.id);
    const items = ids.length === 0 ? [] : await this.withDetails().whereInIds(ids).getMany();
    return [items, total];
  }

  /** Conta numa consulta só; as canceladas contam só a partir de `cancelledSince`. */
  async summarize(
    filter: Pick<SubscriptionFilter, 'planId' | 'unitId'>,
    cutoffs: BillingCutoffs,
    cancelledSince: Date,
  ): Promise<SubscriptionSummary> {
    const count = (condition: string): string => `COUNT(*) FILTER (WHERE ${condition})::int`;
    const query = this.dataSource
      .getRepository(Subscription)
      .createQueryBuilder(SUBSCRIPTION_ALIAS)
      .select(count(SITUATION_CONDITIONS[SubscriptionSituation.Active]), 'active')
      .addSelect(count(SITUATION_CONDITIONS[SubscriptionSituation.Pending]), 'pending')
      .addSelect(count(SITUATION_CONDITIONS[SubscriptionSituation.Overdue]), 'overdue')
      .addSelect(
        count(
          `${SITUATION_CONDITIONS[SubscriptionSituation.Cancelled]} AND "${SUBSCRIPTION_ALIAS}"."cancelled_at" >= :cancelledSince`,
        ),
        'cancelledRecently',
      )
      .setParameters({ ...situationParameters(cutoffs), cancelledSince });
    const row: unknown = await applyFilter(query, filter, cutoffs).getRawOne();
    return toSummary(row);
  }

  /**
   * Cria a matrícula e as mensalidades na mesma transação: ou tudo, ou nada. A unidade fica
   * travada para leitura até o fim, então não é desativada no meio; retorna `null` se ela já
   * estiver inativa.
   */
  async createWithInvoices(data: NewSubscription, invoices: NewInvoice[]): Promise<string | null> {
    return this.dataSource.transaction(async (manager) => {
      if (!(await lockActiveUnit(manager, data.unitId))) {
        return null;
      }
      return insertWithInvoices(manager, data, invoices);
    });
  }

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
      return { outcome: 'replaced', id: await insertWithInvoices(manager, data, invoices) };
    });
  }

  /**
   * Muda a situação só se a matrícula não estiver cancelada (checado no próprio UPDATE,
   * sem corrida). Ao cancelar, as mensalidades pendentes são canceladas juntas.
   * Retorna se a matrícula foi alterada.
   */
  async updateStatus(id: string, status: SubscriptionStatus, changedAt: Date): Promise<boolean> {
    const isCancelling = status === SubscriptionStatus.Cancelled;
    return this.dataSource.transaction(async (manager) => {
      const result = await manager.update(
        Subscription,
        { id, status: Not(SubscriptionStatus.Cancelled) },
        { status, ...(isCancelling ? { cancelledAt: changedAt } : {}) },
      );
      if ((result.affected ?? 0) === 0) {
        return false;
      }
      if (isCancelling) {
        await manager.update(
          Invoice,
          { subscriptionId: id, status: InvoiceStatus.Pending },
          { status: InvoiceStatus.Cancelled },
        );
      }
      return true;
    });
  }

  /** Matrículas com aluno, plano, unidade e mensalidades, das mais novas para as mais antigas. */
  private withDetails(): SelectQueryBuilder<Subscription> {
    return this.dataSource
      .getRepository(Subscription)
      .createQueryBuilder(SUBSCRIPTION_ALIAS)
      .leftJoinAndSelect(`${SUBSCRIPTION_ALIAS}.plan`, 'plan')
      .leftJoinAndSelect(`${SUBSCRIPTION_ALIAS}.student`, 'student')
      .leftJoinAndSelect(`${SUBSCRIPTION_ALIAS}.unit`, 'unit')
      .leftJoinAndSelect(`${SUBSCRIPTION_ALIAS}.invoices`, 'invoice')
      .orderBy(`${SUBSCRIPTION_ALIAS}.createdAt`, 'DESC')
      .addOrderBy(`${SUBSCRIPTION_ALIAS}.id`, 'ASC')
      .addOrderBy('invoice.dueDate', 'ASC');
  }

  findInvoiceById(id: string): Promise<Invoice | null> {
    return this.dataSource.getRepository(Invoice).findOneBy({ id });
  }

  /** Marca como paga só se ainda estiver pendente. Retorna se a mensalidade foi alterada. */
  async markInvoicePaid(id: string, paidAt: Date): Promise<boolean> {
    const result = await this.dataSource
      .getRepository(Invoice)
      .update({ id, status: InvoiceStatus.Pending }, { status: InvoiceStatus.Paid, paidAt });
    return (result.affected ?? 0) > 0;
  }
}

function toSummary(row: unknown): SubscriptionSummary {
  const summary: SubscriptionSummary = { active: 0, pending: 0, overdue: 0, cancelledRecently: 0 };
  for (const field of SUMMARY_FIELDS) {
    const value: unknown = typeof row === 'object' && row !== null ? Reflect.get(row, field) : null;
    if (typeof value !== 'number') {
      throw new Error('Resumo de matrículas em formato inesperado');
    }
    summary[field] = value;
  }
  return summary;
}
