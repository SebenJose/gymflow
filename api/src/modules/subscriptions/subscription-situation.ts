import { addDays } from '../../common/dates/add-days.js';
import { InvoiceStatus, SubscriptionStatus } from './subscription-status.js';

/**
 * Situação da matrícula na tela de matrículas do admin, derivada da situação e das mensalidades:
 * - `pending`: aberta (ativa ou suspensa) com mensalidade vencida há até 30 dias;
 * - `overdue` (inadimplente): aberta com mensalidade vencida há mais de 30 dias;
 * - `active` / `suspended`: aberta e sem mensalidade vencida;
 * - `cancelled`: cancelada.
 */
export enum SubscriptionSituation {
  Active = 'active',
  Pending = 'pending',
  Overdue = 'overdue',
  Suspended = 'suspended',
  Cancelled = 'cancelled',
}

/** Dias de tolerância depois do vencimento antes de a matrícula ficar inadimplente. */
export const OVERDUE_TOLERANCE_DAYS = 30;

/** Datas de corte da regra: vencida antes de `today` atrasa; antes de `overdueBefore`, inadimple. */
// "Canceladas (30d)" do resumo do admin.
const RECENT_CANCELLATION_DAYS = 30;
const MS_PER_DAY = 86_400_000;

/** Instante a partir do qual um cancelamento ainda conta como recente. */
export function recentCancellationCutoff(now: Date): Date {
  return new Date(now.getTime() - RECENT_CANCELLATION_DAYS * MS_PER_DAY);
}

export type BillingCutoffs = { today: string; overdueBefore: string };

export function billingCutoffs(today: string): BillingCutoffs {
  return { today, overdueBefore: addDays(today, -OVERDUE_TOLERANCE_DAYS) };
}

type ClassifiableSubscription = {
  status: SubscriptionStatus;
  invoices: readonly { status: InvoiceStatus; dueDate: string }[];
};

/** A mesma regra vale no SQL dos filtros (`subscription-filters.ts`). */
export function situationOf(
  { status, invoices }: ClassifiableSubscription,
  { today, overdueBefore }: BillingCutoffs,
): SubscriptionSituation {
  if (status === SubscriptionStatus.Cancelled) {
    return SubscriptionSituation.Cancelled;
  }
  const lateDueDates = invoices
    .filter((invoice) => invoice.status === InvoiceStatus.Pending && invoice.dueDate < today)
    .map((invoice) => invoice.dueDate);
  if (lateDueDates.some((dueDate) => dueDate < overdueBefore)) {
    return SubscriptionSituation.Overdue;
  }
  if (lateDueDates.length > 0) {
    return SubscriptionSituation.Pending;
  }
  return status === SubscriptionStatus.Active
    ? SubscriptionSituation.Active
    : SubscriptionSituation.Suspended;
}
