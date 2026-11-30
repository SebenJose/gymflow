import type { ReactElement } from 'react';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatCents, formatDate } from '@/lib/format';
import type { Subscription, SubscriptionStatus } from '../schemas/plan-schema';
import { SummaryItem } from './summary-item';

type CurrentSubscriptionProps = {
  subscription: Subscription;
};

const STATUS_BADGE: Record<SubscriptionStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Ativa', tone: 'success' },
  suspended: { label: 'Suspensa', tone: 'neutral' },
  cancelled: { label: 'Cancelada', tone: 'danger' },
};

const NO_PENDING_INVOICE_LABEL = 'Sem pendências';

// A API devolve as mensalidades ordenadas por vencimento, então a primeira pendente é a próxima.
export function CurrentSubscription({ subscription }: CurrentSubscriptionProps): ReactElement {
  const status = STATUS_BADGE[subscription.status];
  const nextInvoice = subscription.invoices.find((invoice) => invoice.status === 'pending');

  return (
    <Card className="grid grid-cols-2 gap-6 md:grid-cols-4">
      <SummaryItem label="Plano atual">{subscription.plan.name}</SummaryItem>
      <SummaryItem label="Situação">
        <Badge tone={status.tone} dot>
          {status.label}
        </Badge>
      </SummaryItem>
      <SummaryItem label="Próximo vencimento">
        {nextInvoice ? formatDate(nextInvoice.dueDate) : NO_PENDING_INVOICE_LABEL}
      </SummaryItem>
      <SummaryItem label="Valor mensal">{formatCents(subscription.monthlyPriceCents)}</SummaryItem>
    </Card>
  );
}
