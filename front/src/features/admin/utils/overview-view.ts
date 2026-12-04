import type { BadgeTone } from '@/components/ui/badge';
import { toCsv } from '@/lib/csv';
import { formatCents, formatDate } from '@/lib/format';
import type { InvoiceSituation, UpcomingInvoice } from '../schemas/overview-schema';

const LOCALE = 'pt-BR';
const PERCENT = 100;
// A partir de R$ 10 mil a receita aparece abreviada ("R$ 184,3 mil"), como no protótipo.
const COMPACT_FROM_CENTS = 1_000_000;
const NO_BREAK_SPACE = / /g;
const COMPACT_CURRENCY = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const SIGNED_PERCENT = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});
const PERCENT_ONE_DECIMAL = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const COUNT = new Intl.NumberFormat(LOCALE);

export type TrendTone = 'up' | 'down' | 'neutral';
export type Trend = { text: string; tone: TrendTone };

export const INVOICE_SITUATION_VIEW: Record<InvoiceSituation, { label: string; tone: BadgeTone }> =
  {
    paid: { label: 'Paga', tone: 'success' },
    pending: { label: 'Pendente', tone: 'neutral' },
    overdue: { label: 'Inadimplente', tone: 'danger' },
  };

export function formatCount(value: number): string {
  return COUNT.format(value);
}

export function formatRevenue(cents: number): string {
  if (Math.abs(cents) < COMPACT_FROM_CENTS) return formatCents(cents);
  return COMPACT_CURRENCY.format(cents / PERCENT).replace(NO_BREAK_SPACE, ' ');
}

/** "novembro de 2026" (com o ano) ou "outubro" (sem), a partir de `AAAA-MM` e um deslocamento. */
export function monthLabel(month: string, offset = 0, withYear = true): string {
  const [year = 0, monthNumber = 1] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, monthNumber - 1 + offset, 1));
  return new Intl.DateTimeFormat(LOCALE, {
    month: 'long',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(date);
}

export function newSubscriptionsTrend(count: number): Trend {
  return count > 0
    ? { text: `+${formatCount(count)} este mês`, tone: 'up' }
    : { text: 'Nenhuma nova este mês', tone: 'neutral' };
}

/** Sem receita no mês anterior não há base de comparação. */
export function revenueTrend(current: number, previous: number, month: string): Trend | undefined {
  if (previous === 0) return undefined;
  const change = ((current - previous) * PERCENT) / previous;
  const text = `${SIGNED_PERCENT.format(change).replace('-', '−')}% vs. ${monthLabel(month, -1, false)}`;
  if (Math.abs(change) < 0.05) return { text, tone: 'neutral' };
  return { text, tone: change > 0 ? 'up' : 'down' };
}

export function delinquencyTrend(overdue: number, open: number): Trend | undefined {
  if (open === 0) return undefined;
  const text = `${PERCENT_ONE_DECIMAL.format((overdue * PERCENT) / open)}% das matrículas`;
  return { text, tone: overdue > 0 ? 'down' : 'neutral' };
}

/** Vencida e não paga: a data aparece em vermelho, mesmo antes de virar inadimplência. */
export function isLate(invoice: UpcomingInvoice, today: string): boolean {
  return invoice.situation !== 'paid' && invoice.dueDate < today;
}

const CSV_HEADER = ['Aluno', 'Plano', 'Vencimento', 'Valor', 'Situação'];

export function toUpcomingInvoicesCsv(invoices: readonly UpcomingInvoice[]): string {
  return toCsv(
    CSV_HEADER,
    invoices.map((invoice) => [
      invoice.studentName,
      invoice.planName,
      formatDate(invoice.dueDate),
      formatCents(invoice.amountCents),
      INVOICE_SITUATION_VIEW[invoice.situation].label,
    ]),
  );
}
