'use client';

import { CreditCard } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getNextPendingInvoice,
  SUBSCRIPTION_STATUS_VIEW,
  useMySubscriptions,
} from '@/features/plans';
import { useAcademyToday } from '@/features/workouts';
import { formatDate } from '@/lib/format';

const NO_PENDING_INVOICE_LABEL = 'Sem pendências';
const OVERDUE_LABEL = 'em atraso';

// Só é montado para alunos: o ProfileScreen decide, então o hook não dispara para instrutor e admin.
export function SubscriptionCard(): ReactElement {
  const subscriptions = useMySubscriptions();
  const today = useAcademyToday();
  const { data, error, openSubscription } = subscriptions;

  if (error !== undefined) {
    return (
      <Card>
        <ErrorState
          message="Não foi possível carregar sua matrícula"
          onRetry={subscriptions.reload}
        />
      </Card>
    );
  }
  if (data === undefined) {
    return (
      <Card className="flex flex-col gap-4">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-32" />
      </Card>
    );
  }
  if (openSubscription === undefined) {
    return (
      <Card>
        <EmptyState
          icon={CreditCard}
          title="Sem matrícula ativa"
          description="Veja os planos da academia para contratar um."
        />
      </Card>
    );
  }

  const status = SUBSCRIPTION_STATUS_VIEW[openSubscription.status];
  const next = getNextPendingInvoice(openSubscription.invoices, today);
  const rows: { label: string; value: ReactNode }[] = [
    { label: 'Plano', value: openSubscription.plan.name },
    {
      label: 'Situação',
      value: (
        <Badge tone={status.tone} dot>
          {status.label}
        </Badge>
      ),
    },
    {
      label: 'Vencimento',
      value:
        next === undefined ? (
          NO_PENDING_INVOICE_LABEL
        ) : (
          <>
            {formatDate(next.invoice.dueDate)}
            {next.isOverdue ? <span className="text-danger"> · {OVERDUE_LABEL}</span> : null}
          </>
        ),
    },
  ];

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-base font-semibold text-foreground">Matrícula</h2>
      <dl className="flex flex-col">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0"
          >
            <dt className="text-sm text-muted">{row.label}</dt>
            <dd className="text-right text-sm font-semibold text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
