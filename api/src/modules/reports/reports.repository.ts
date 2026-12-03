import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type ObjectLiteral, type SelectQueryBuilder } from 'typeorm';
import { BUSINESS_TIME_ZONE } from '../../common/clock/clock.js';
import { GymClass } from '../classes/entities/gym-class.entity.js';
import { whereStartsWithin } from '../classes/starts-within.js';
import { Invoice } from '../subscriptions/entities/invoice.entity.js';
import { Subscription } from '../subscriptions/entities/subscription.entity.js';
import {
  SITUATION_CONDITIONS,
  SUBSCRIPTION_ALIAS,
  situationParameters,
} from '../subscriptions/subscription-filters.js';
import {
  type BillingCutoffs,
  SubscriptionSituation,
} from '../subscriptions/subscription-situation.js';
import { InvoiceStatus, SubscriptionStatus } from '../subscriptions/subscription-status.js';
import type { OccupancySession } from './occupancy.js';
import type { DayRange, MonthRange } from './overview-period.js';

export type SubscriptionCounts = {
  /** Matrículas com status ativo (com ou sem atraso). */
  active: number;
  /** Ativas e suspensas: a base do percentual de inadimplentes. */
  open: number;
  /** Inadimplentes pela regra da tela de matrículas (atraso acima da tolerância). */
  overdue: number;
  /** Contratadas no mês no fuso da academia; trocas de plano não contam. */
  newThisMonth: number;
};

export type RevenueTotals = { currentMonthCents: number; previousMonthCents: number };

const INVOICE_ALIAS = 'invoice';

const count = (condition: string): string => `COUNT(*) FILTER (WHERE ${condition})::int`;
// SUM de integer é bigint, que o driver devolve como texto; o valor cabe com folga num number.
const sumDue = (from: string, to: string): string =>
  `COALESCE(SUM("${INVOICE_ALIAS}"."amount_cents") FILTER (WHERE "${INVOICE_ALIAS}"."due_date" >= :${from} AND "${INVOICE_ALIAS}"."due_date" < :${to}), 0)::text`;

function byUnit<T extends ObjectLiteral>(
  query: SelectQueryBuilder<T>,
  unitId: string | undefined,
): SelectQueryBuilder<T> {
  return unitId === undefined
    ? query
    : query.andWhere(`"${SUBSCRIPTION_ALIAS}"."unit_id" = :unitId`, { unitId });
}

function readNumber(row: unknown, field: string): number {
  const value: unknown = typeof row === 'object' && row !== null ? Reflect.get(row, field) : null;
  const parsed = typeof value === 'string' ? Number(value) : value;
  if (typeof parsed !== 'number' || !Number.isFinite(parsed)) {
    throw new Error(`Relatório em formato inesperado: ${field}`);
  }
  return parsed;
}

/** Consultas só de leitura da Visão geral do admin. */
@Injectable()
export class ReportsRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async countSubscriptions(
    unitId: string | undefined,
    cutoffs: BillingCutoffs,
    monthStart: string,
  ): Promise<SubscriptionCounts> {
    const alias = `"${SUBSCRIPTION_ALIAS}"`;
    const query = this.dataSource
      .getRepository(Subscription)
      .createQueryBuilder(SUBSCRIPTION_ALIAS)
      .select(count(`${alias}."status" = :activeStatus`), 'active')
      .addSelect(count(`${alias}."status" IN (:...openStatuses)`), 'open')
      .addSelect(count(SITUATION_CONDITIONS[SubscriptionSituation.Overdue]), 'overdue')
      .addSelect(
        count(
          `${alias}."previous_subscription_id" IS NULL AND (${alias}."created_at" AT TIME ZONE :timeZone)::date >= :monthStart`,
        ),
        'newThisMonth',
      )
      .setParameters({ ...situationParameters(cutoffs), timeZone: BUSINESS_TIME_ZONE, monthStart });
    const row: unknown = await byUnit(query, unitId).getRawOne();
    return {
      active: readNumber(row, 'active'),
      open: readNumber(row, 'open'),
      overdue: readNumber(row, 'overdue'),
      newThisMonth: readNumber(row, 'newThisMonth'),
    };
  }

  /** Mensalidades não canceladas que vencem no mês corrente e no anterior. */
  async sumRevenue(unitId: string | undefined, month: MonthRange): Promise<RevenueTotals> {
    const query = this.dataSource
      .getRepository(Invoice)
      .createQueryBuilder(INVOICE_ALIAS)
      .innerJoin(`${INVOICE_ALIAS}.subscription`, SUBSCRIPTION_ALIAS)
      .select(sumDue('start', 'nextStart'), 'currentMonthCents')
      .addSelect(sumDue('previousStart', 'start'), 'previousMonthCents')
      .where(`"${INVOICE_ALIAS}"."status" <> :cancelledInvoice`, {
        cancelledInvoice: InvoiceStatus.Cancelled,
      })
      .setParameters({ ...month });
    const row: unknown = await byUnit(query, unitId).getRawOne();
    return {
      currentMonthCents: readNumber(row, 'currentMonthCents'),
      previousMonthCents: readNumber(row, 'previousMonthCents'),
    };
  }

  /**
   * Mensalidades das matrículas abertas que vencem até `windowEnd`: as dos próximos dias (pagas
   * ou não) e as já vencidas sem pagamento, que também precisam de cobrança.
   */
  findUpcomingInvoices(
    unitId: string | undefined,
    today: string,
    windowEnd: string,
  ): Promise<Invoice[]> {
    const query = this.dataSource
      .getRepository(Invoice)
      .createQueryBuilder(INVOICE_ALIAS)
      .innerJoinAndSelect(`${INVOICE_ALIAS}.subscription`, SUBSCRIPTION_ALIAS)
      .innerJoinAndSelect(`${SUBSCRIPTION_ALIAS}.student`, 'student')
      .innerJoinAndSelect(`${SUBSCRIPTION_ALIAS}.plan`, 'plan')
      .where(`${SUBSCRIPTION_ALIAS}.status <> :cancelledStatus`, {
        cancelledStatus: SubscriptionStatus.Cancelled,
      })
      .andWhere(`${INVOICE_ALIAS}.status <> :cancelledInvoice`, {
        cancelledInvoice: InvoiceStatus.Cancelled,
      })
      .andWhere(`${INVOICE_ALIAS}.dueDate <= :windowEnd`, { windowEnd })
      .andWhere(`(${INVOICE_ALIAS}.status = :pending OR ${INVOICE_ALIAS}.dueDate >= :today)`, {
        pending: InvoiceStatus.Pending,
        today,
      })
      .orderBy(`${INVOICE_ALIAS}.dueDate`, 'ASC')
      .addOrderBy('student.name', 'ASC');
    return byUnit(query, unitId).getMany();
  }

  /** Aulas da janela, da unidade pedida ou de todas. */
  findSessions(unitId: string | undefined, period: DayRange): Promise<OccupancySession[]> {
    const query = this.dataSource
      .getRepository(GymClass)
      .createQueryBuilder('gymClass')
      .select(['gymClass.id', 'gymClass.name', 'gymClass.startsAt'])
      .addSelect(['gymClass.capacity', 'gymClass.bookedCount']);
    if (unitId !== undefined) {
      query.andWhere('gymClass.unitId = :unitId', { unitId });
    }
    return whereStartsWithin(query, 'gymClass', period).getMany();
  }
}
