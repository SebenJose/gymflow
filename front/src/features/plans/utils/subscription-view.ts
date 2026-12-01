import type { BadgeTone } from '@/components/ui/badge';
import type { Subscription, SubscriptionStatus } from '../schemas/plan-schema';

type SubscriptionStatusView = {
  label: string;
  tone: BadgeTone;
};

export type NextPendingInvoice = {
  invoice: Subscription['invoices'][number];
  isOverdue: boolean;
};

export const SUBSCRIPTION_STATUS_VIEW: Record<SubscriptionStatus, SubscriptionStatusView> = {
  active: { label: 'Ativa', tone: 'success' },
  suspended: { label: 'Suspensa', tone: 'neutral' },
  cancelled: { label: 'Cancelada', tone: 'danger' },
};

// A API devolve as mensalidades por vencimento, então a primeira pendente é a próxima.
// Vencimento é um dia (AAAA-MM-DD), então a comparação de texto é a de datas. Vencer hoje ainda não é atraso.
// Sem `today` (servidor ou hidratação) não dá para saber se há atraso: nunca marca como atrasada.
export function getNextPendingInvoice(
  invoices: readonly Subscription['invoices'][number][],
  today: string | null,
): NextPendingInvoice | undefined {
  const invoice = invoices.find((item) => item.status === 'pending');
  if (invoice === undefined) return undefined;
  return { invoice, isOverdue: today !== null && invoice.dueDate < today };
}
