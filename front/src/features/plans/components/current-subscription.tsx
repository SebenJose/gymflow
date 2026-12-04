'use client';

import type { ReactElement, Ref } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  // Sem ele (matrícula já cancelada ou suspensa), o botão "Cancelar plano" não aparece.
  onCancel?: (() => void) | undefined;
};

const NO_PENDING_INVOICE_LABEL = 'Sem pendências';
const OVERDUE_LABEL = 'em atraso';

// Cancelada pelo aluno: mostra até quando vale o acesso no lugar do próximo vencimento.
function nextDueContent(subscription: Subscription, today: string | null): ReactElement | string {
  const next = getNextPendingInvoice(subscription.invoices, today);
  if (subscription.accessUntil !== null) return `Até ${formatDate(subscription.accessUntil)}`;
  if (next === undefined) return NO_PENDING_INVOICE_LABEL;
  return (
    <>
      {formatDate(next.invoice.dueDate)}
      {next.isOverdue ? <span className="text-danger"> · {OVERDUE_LABEL}</span> : null}
    </>
  );
}

export function CurrentSubscription({
  subscription,
  focusRef,
  onCancel,
}: CurrentSubscriptionProps): ReactElement {
  const status = SUBSCRIPTION_STATUS_VIEW[subscription.status];
  const today = useAcademyToday();

  return (
    <Card
      ref={focusRef}
      tabIndex={-1}
      className="grid grid-cols-2 items-center gap-6 md:grid-cols-[repeat(4,1fr)_auto]"
    >
      <SummaryItem label="Plano atual">{subscription.plan.name}</SummaryItem>
      <SummaryItem label="Situação">
        <Badge tone={status.tone} dot>
          {status.label}
        </Badge>
      </SummaryItem>
      <SummaryItem label={subscription.accessUntil === null ? 'Próximo vencimento' : 'Acesso'}>
        {nextDueContent(subscription, today)}
      </SummaryItem>
      <SummaryItem label="Valor mensal">{formatCents(subscription.monthlyPriceCents)}</SummaryItem>
      {onCancel === undefined ? null : (
        <Button
          variant="ghost"
          onClick={onCancel}
          className="justify-self-start md:justify-self-end"
        >
          Cancelar plano
        </Button>
      )}
    </Card>
  );
}
