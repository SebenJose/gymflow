import { addMonths } from './billing-schedule.js';
import type { Invoice } from './entities/invoice.entity.js';
import { InvoiceStatus } from './subscription-status.js';

const MS_PER_DAY = 86_400_000;

export type PlanChangeQuote = {
  /** Próximo vencimento: o dia de vencimento do aluno não muda com a troca. */
  nextDueDate: string;
  /** Diferença proporcional aos dias que faltam do mês corrente (negativa: desconto). */
  prorationCents: number;
  /** Primeira mensalidade do plano novo: preço novo + acertos, nunca abaixo de zero. */
  firstInvoiceCents: number;
};

export type BillingCycle = { start: string; nextDueDate: string };

/** O que a matrícula atual cobra; `invoices` dá o dia de vencimento e os acertos pendentes. */
export type CurrentBilling = { invoices: readonly Invoice[]; monthlyPriceCents: number };

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MS_PER_DAY);
}

/**
 * Dia que ancora os meses de cobrança: o primeiro vencimento. Numa matrícula contratada ele é o
 * início; numa criada por troca de plano, é o vencimento seguinte à troca (o dia do aluno).
 */
export function billingAnchor(invoices: readonly Invoice[], fallback: string): string {
  return invoices.reduce<string>(
    (earliest, { dueDate }) => (dueDate < earliest ? dueDate : earliest),
    invoices[0]?.dueDate ?? fallback,
  );
}

/** Mês de cobrança em que `today` cai, contado a partir de `anchor` (também antes dele). */
export function currentCycle(anchor: string, today: string): BillingCycle {
  let months = 0;
  while (addMonths(anchor, months) <= today) {
    months += 1;
  }
  return { start: addMonths(anchor, months - 1), nextDueDate: addMonths(anchor, months) };
}

/**
 * Troca de plano com diferença proporcional: o mês corrente já foi cobrado pelo preço atual
 * (pago ou em aberto); os dias que faltam até o próximo vencimento são acertados nele, pela
 * diferença entre os preços. Se a mensalidade desse vencimento já trazia um acerto (de uma troca
 * anterior), ele passa para a nova, porque a antiga é cancelada.
 */
export function quotePlanChange(
  current: CurrentBilling,
  today: string,
  newCents: number,
): PlanChangeQuote {
  const anchor = billingAnchor(current.invoices, today);
  const { start, nextDueDate } = currentCycle(anchor, today);
  const share = daysBetween(today, nextDueDate) / daysBetween(start, nextDueDate);
  const prorationCents = Math.round((newCents - current.monthlyPriceCents) * share);
  const replaced = current.invoices.find(
    (invoice) => invoice.dueDate === nextDueDate && invoice.status === InvoiceStatus.Pending,
  );
  const carriedCents =
    replaced === undefined ? 0 : replaced.amountCents - current.monthlyPriceCents;
  return {
    nextDueDate,
    prorationCents,
    firstInvoiceCents: Math.max(0, newCents + prorationCents + carriedCents),
  };
}

/** Mensalidade que ainda vai vencer e já foi paga: trocar ou cancelar perderia esse pagamento. */
export function hasPrepaidInvoice(invoices: readonly Invoice[], today: string): boolean {
  return invoices.some(
    (invoice) => invoice.dueDate > today && invoice.status === InvoiceStatus.Paid,
  );
}

/** Mensalidade vencida e não paga: o aluno regulariza antes de trocar ou cancelar sozinho. */
export function hasLateInvoice(invoices: readonly Invoice[], today: string): boolean {
  return invoices.some(
    (invoice) => invoice.dueDate < today && invoice.status === InvoiceStatus.Pending,
  );
}
