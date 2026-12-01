import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { Subscription, UseMySubscriptionsResult } from '@/features/plans';
import { cn } from '@/lib/cn';
import { formatCents, formatDate } from '@/lib/format';
import { PrimaryLinkButton } from './primary-link-button';

type SubscriptionBannerProps = {
  subscription: UseMySubscriptionsResult;
};

const STATUS_LABEL: Record<Subscription['status'], string> = {
  active: 'ativa',
  suspended: 'suspensa',
  cancelled: 'cancelada',
};

// A API devolve as mensalidades por vencimento: a primeira pendente é a próxima.
function describeNextInvoice(subscription: Subscription): string {
  const nextInvoice = subscription.invoices.find((invoice) => invoice.status === 'pending');
  if (nextInvoice === undefined) return 'Sem mensalidades pendentes';
  return `Próxima mensalidade de ${formatCents(nextInvoice.amountCents)} vence em ${formatDate(nextInvoice.dueDate)}`;
}

export function SubscriptionBanner({ subscription }: SubscriptionBannerProps): ReactElement {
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
        <PrimaryLinkButton href="/planos">Ver planos</PrimaryLinkButton>
      </Card>
    );
  }

  // O check verde só vale para matrícula ativa: na suspensa ele passaria uma situação falsa.
  const isActive = openSubscription.status === 'active';
  const StatusIcon = isActive ? CircleCheck : CircleAlert;
  const iconClasses = cn('mt-0.5 size-5 shrink-0', isActive ? 'text-success' : 'text-muted');

  return (
    <Card className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <StatusIcon aria-hidden="true" className={iconClasses} />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-base font-semibold text-foreground">
            {`Plano ${openSubscription.plan.name} · matrícula ${STATUS_LABEL[openSubscription.status]}`}
          </p>
          <p className="text-sm text-muted">{describeNextInvoice(openSubscription)}</p>
        </div>
      </div>
      <PrimaryLinkButton href="/planos">Ver plano</PrimaryLinkButton>
    </Card>
  );
}
