import { getNextPendingInvoice } from '@/features/plans';
import { formatCents } from '@/lib/format';
import type { AdminInvoice, AdminSubscription } from '../schemas/subscription-schema';

const EMPTY_CELL = '—';

export type SubscriptionRowView = {
  // Mês e ano de início, "03/2024".
  since: string;
  // Próxima mensalidade a pagar (a mais antiga pendente), "05/12"; "—" sem nenhuma.
  dueDate: string;
  amount: string;
  isLate: boolean;
  nextInvoice: AdminInvoice | undefined;
};

// Datas da API são dias AAAA-MM-DD; recortar evita o fuso do navegador.
function monthYear(isoDate: string): string {
  return `${isoDate.slice(5, 7)}/${isoDate.slice(0, 4)}`;
}

function dayMonth(isoDate: string): string {
  return `${isoDate.slice(8, 10)}/${isoDate.slice(5, 7)}`;
}

export function toRowView(subscription: AdminSubscription, today: string): SubscriptionRowView {
  const next = getNextPendingInvoice(subscription.invoices, today);
  return {
    since: monthYear(subscription.startDate),
    dueDate: next === undefined ? EMPTY_CELL : dayMonth(next.invoice.dueDate),
    amount: next === undefined ? EMPTY_CELL : formatCents(next.invoice.amountCents),
    isLate: next?.isOverdue ?? false,
    nextInvoice: next?.invoice,
  };
}
