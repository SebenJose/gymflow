import type { SelectQueryBuilder } from 'typeorm';
import type { Subscription } from './entities/subscription.entity.js';
import { type BillingCutoffs, SubscriptionSituation } from './subscription-situation.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';

/** Alias da matrícula nas consultas; os fragmentos de SQL abaixo dependem dele. */
export const SUBSCRIPTION_ALIAS = 'subscription';

/** Busca só com dígitos, pontos e hífen também é procurada no CPF. */
const CPF_SEARCH = /^[\d.-]+$/;

const late = (cutoff: string): string =>
  `EXISTS (SELECT 1 FROM "invoices" "late" WHERE "late"."subscription_id" = "${SUBSCRIPTION_ALIAS}"."id" AND "late"."status" = :pendingInvoice AND "late"."due_date" < :${cutoff})`;

/** Mesma regra de `situationOf`, em SQL, para filtrar e contar no banco. */
const HAS_LATE = late('today');
const HAS_LONG_LATE = late('overdueBefore');
const IS_OPEN = `"${SUBSCRIPTION_ALIAS}"."status" IN (:...openStatuses)`;
const HAS_STATUS = (parameter: string): string =>
  `"${SUBSCRIPTION_ALIAS}"."status" = :${parameter}`;

export const SITUATION_CONDITIONS: Record<SubscriptionSituation, string> = {
  [SubscriptionSituation.Cancelled]: HAS_STATUS('cancelledStatus'),
  [SubscriptionSituation.Overdue]: `${IS_OPEN} AND ${HAS_LONG_LATE}`,
  [SubscriptionSituation.Pending]: `${IS_OPEN} AND ${HAS_LATE} AND NOT ${HAS_LONG_LATE}`,
  [SubscriptionSituation.Active]: `${HAS_STATUS('activeStatus')} AND NOT ${HAS_LATE}`,
  [SubscriptionSituation.Suspended]: `${HAS_STATUS('suspendedStatus')} AND NOT ${HAS_LATE}`,
};

/** Parâmetros usados pelos fragmentos de `SITUATION_CONDITIONS`. */
export function situationParameters({
  today,
  overdueBefore,
}: BillingCutoffs): Record<string, unknown> {
  return {
    today,
    overdueBefore,
    pendingInvoice: InvoiceStatus.Pending,
    openStatuses: [SubscriptionStatus.Active, SubscriptionStatus.Suspended],
    activeStatus: SubscriptionStatus.Active,
    suspendedStatus: SubscriptionStatus.Suspended,
    cancelledStatus: SubscriptionStatus.Cancelled,
  };
}

export type SubscriptionFilter = {
  status?: SubscriptionStatus | undefined;
  studentId?: string | undefined;
  planId?: string | undefined;
  unitId?: string | undefined;
  situation?: SubscriptionSituation | undefined;
  /** Parte do nome ou do e-mail do aluno, ou o começo do CPF (com ou sem máscara). */
  search?: string | undefined;
};

/** Aplica os filtros informados; o ausente fica fora da consulta. Espera `student` já ligado. */
export function applyFilter<T extends SelectQueryBuilder<Subscription>>(
  query: T,
  filter: SubscriptionFilter,
  cutoffs: BillingCutoffs,
): T {
  const column = (name: string): string => `"${SUBSCRIPTION_ALIAS}"."${name}"`;
  if (filter.status !== undefined) {
    query.andWhere(`${column('status')} = :status`, { status: filter.status });
  }
  if (filter.studentId !== undefined) {
    query.andWhere(`${column('student_id')} = :studentId`, { studentId: filter.studentId });
  }
  if (filter.planId !== undefined) {
    query.andWhere(`${column('plan_id')} = :planId`, { planId: filter.planId });
  }
  if (filter.unitId !== undefined) {
    query.andWhere(`${column('unit_id')} = :unitId`, { unitId: filter.unitId });
  }
  if (filter.situation !== undefined) {
    query.andWhere(SITUATION_CONDITIONS[filter.situation], situationParameters(cutoffs));
  }
  if (filter.search !== undefined) {
    applySearch(query, filter.search);
  }
  return query;
}

function applySearch(query: SelectQueryBuilder<Subscription>, search: string): void {
  const alternatives = ['"student"."name" ILIKE :contains', '"student"."email" ILIKE :contains'];
  const cpfDigits = search.replace(/\D/g, '');
  if (CPF_SEARCH.test(search) && cpfDigits !== '') {
    alternatives.push('"student"."cpf" LIKE :cpfPrefix');
  }
  query.andWhere(`(${alternatives.join(' OR ')})`, {
    contains: `%${escapeLike(search)}%`,
    cpfPrefix: `${cpfDigits}%`,
  });
}

/** `%`, `_` e `\` digitados pelo usuário valem como texto, não como curinga do LIKE. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (character) => `\\${character}`);
}
