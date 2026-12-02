'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { LinkButton } from '@/components/ui/link-button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getNextPendingInvoice,
  type NextPendingInvoice,
  type Subscription,
  type UseMySubscriptionsResult,
} from '@/features/plans';
import { useAcademyToday } from '@/features/workouts';
import { cn } from '@/lib/cn';
import { formatCents, formatDate } from '@/lib/format';

type SubscriptionBannerProps = {
  subscription: UseMySubscriptionsResult;
};

const STATUS_LABEL: Record<Subscription['status'], string> = {
  active: 'ativa',
  suspended: 'suspensa',
  cancelled: 'cancelada',
};

function describeNextInvoice(next: NextPendingInvoice | undefined): string {
  if (next === undefined) return 'Sem mensalidades pendentes';
  const amount = formatCents(next.invoice.amountCents);
  const dueDate = formatDate(next.invoice.dueDate);
  if (next.isOverdue) return `Mensalidade de ${amount} em atraso desde ${dueDate}`;
  return `Próxima mensalidade de ${amount} vence em ${dueDate}`;
}

export function SubscriptionBanner({ subscription }: SubscriptionBannerProps): ReactElement {
  const today = useAcademyToday();
  const { openSubscription, error, isLoading, reload } = subscription;

  if (error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar seu plano" onRetry={reload} />
      </Card>
    );
  }

  if (isLoading) return <Skeleton className="h-24 w-full rounded-2xl" />;

  if (openSubscription === undefined) {
    return (
      <Card className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-base font-semibold text-foreground">
            Você ainda não tem um plano ativo
          </p>
          <p className="text-sm text-muted">Escolha um plano para começar a treinar na academia.</p>
        </div>
        <LinkButton href="/planos" variant="primary">
          Ver planos
        </LinkButton>
      </Card>
    );
  }

  const next = getNextPendingInvoice(openSubscription.invoices, today);
  const isOverdue = next?.isOverdue === true;
  // O check verde só vale para matrícula ativa sem atraso: na suspensa ou inadimplente ele passaria uma situação falsa.
  const isActive = openSubscription.status === 'active';
  const StatusIcon = isActive && !isOverdue ? CircleCheck : CircleAlert;
  const iconClasses = cn(
    'mt-0.5 size-5 shrink-0',
    isOverdue ? 'text-danger' : isActive ? 'text-success' : 'text-muted',
  );

  return (
    <Card className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <StatusIcon aria-hidden="true" className={iconClasses} />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-base font-semibold text-foreground">
            {`Plano ${openSubscription.plan.name} · matrícula ${STATUS_LABEL[openSubscription.status]}`}
          </p>
          <p className={cn('text-sm', isOverdue ? 'text-danger' : 'text-muted')}>
            {describeNextInvoice(next)}
          </p>
        </div>
      </div>
      <LinkButton href="/planos" variant="primary">
        Ver plano
      </LinkButton>
    </Card>
  );
}
