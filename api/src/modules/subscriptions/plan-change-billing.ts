import { addMonths } from './billing-schedule.js';

const MS_PER_DAY = 86_400_000;

export type PlanChangeQuote = {
  /** Próximo vencimento: o dia de vencimento do aluno não muda com a troca. */
  nextDueDate: string;
  /** Diferença proporcional aos dias que faltam do mês corrente (negativa: desconto). */
  prorationCents: number;
  /** Primeira mensalidade do plano novo: preço novo + diferença, nunca abaixo de zero. */
  firstInvoiceCents: number;
};

export type PlanChangePrices = { currentCents: number; newCents: number };

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MS_PER_DAY);
}

/**
 * Troca de plano com diferença proporcional: o mês corrente já foi cobrado pelo preço atual
 * (pago ou em aberto); os dias que faltam até o próximo vencimento são acertados nele, pela
 * diferença entre os preços. Os meses contam a partir do início da matrícula, como as mensalidades.
 */
export function quotePlanChange(
  subscriptionStart: string,
  today: string,
  { currentCents, newCents }: PlanChangePrices,
): PlanChangeQuote {
  let months = 1;
  while (addMonths(subscriptionStart, months) <= today) {
    months += 1;
  }
  const nextDueDate = addMonths(subscriptionStart, months);
  const cycleStart = addMonths(subscriptionStart, months - 1);
  const share = daysBetween(today, nextDueDate) / daysBetween(cycleStart, nextDueDate);
  const prorationCents = Math.round((newCents - currentCents) * share);
  return {
    nextDueDate,
    prorationCents,
    firstInvoiceCents: Math.max(0, newCents + prorationCents),
  };
}
