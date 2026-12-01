import type { BadgeTone } from '@/components/ui/badge';
import type { AdminInvoice, SubscriptionStatus } from '../schemas/subscription-schema';

type SubscriptionStatusView = {
  label: string;
  tone: BadgeTone;
};

export type InvoiceView = {
  label: string;
  isOverdue: boolean;
};

export const SUBSCRIPTION_STATUS_VIEW: Record<SubscriptionStatus, SubscriptionStatusView> = {
  active: { label: 'Ativa', tone: 'success' },
  suspended: { label: 'Suspensa', tone: 'neutral' },
  cancelled: { label: 'Cancelada', tone: 'danger' },
};

export const STATUS_CHANGED_TITLE: Record<SubscriptionStatus, string> = {
  active: 'Matrícula reativada',
  suspended: 'Matrícula suspensa',
  cancelled: 'Matrícula cancelada',
};

// Vencimento é um dia (AAAA-MM-DD), então a comparação de texto é a de datas. Vencer hoje ainda não é atraso.
export function getInvoiceView(invoice: AdminInvoice, today: string): InvoiceView {
  if (invoice.status === 'paid') return { label: 'Paga', isOverdue: false };
  if (invoice.status === 'cancelled') return { label: 'Cancelada', isOverdue: false };
  if (invoice.dueDate < today) return { label: 'Inadimplente', isOverdue: true };
  return { label: 'Pendente', isOverdue: false };
}
