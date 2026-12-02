'use client';

import type { ReactElement, Ref } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useAcademyToday } from '@/features/workouts';
import { formatCents, formatDate } from '@/lib/format';
import type { Subscription } from '../schemas/plan-schema';
import { getNextPendingInvoice, SUBSCRIPTION_STATUS_VIEW } from '../utils/subscription-view';
import { SummaryItem } from './summary-item';

type CurrentSubscriptionProps = {
  subscription: Subscription;
  // Recebe o foco logo após a contratação, para o teclado não voltar ao body.
  focusRef: Ref<HTMLDivElement>;
};

const NO_PENDING_INVOICE_LABEL = 'Sem pendências';
const OVERDUE_LABEL = 'em atraso';

export function CurrentSubscription({
  subscription,
  focusRef,
}: CurrentSubscriptionProps): ReactElement {
  const today = useAcademyToday();
  const status = SUBSCRIPTION_STATUS_VIEW[subscription.status];
  const next = getNextPendingInvoice(subscription.invoices, today);

  return (
    <Card ref={focusRef} tabIndex={-1} className="grid grid-cols-2 gap-6 md:grid-cols-4">
      <SummaryItem label="Plano atual">{subscription.plan.name}</SummaryItem>
      <SummaryItem label="Situação">
        <Badge tone={status.tone} dot>
          {status.label}
        </Badge>
      </SummaryItem>
      <SummaryItem label="Próximo vencimento">
        {next === undefined ? (
          NO_PENDING_INVOICE_LABEL
        ) : (
          <>
            {formatDate(next.invoice.dueDate)}
            {next.isOverdue ? <span className="text-danger"> · {OVERDUE_LABEL}</span> : null}
          </>
        )}
      </SummaryItem>
      <SummaryItem label="Valor mensal">{formatCents(subscription.monthlyPriceCents)}</SummaryItem>
    </Card>
  );
}
