import { ArrowRight, Download, Wallet } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { UpcomingInvoice } from '../schemas/overview-schema';
import { UpcomingInvoicesTable } from './upcoming-invoices-table';

const SUBSCRIPTIONS_HREF = '/admin/matriculas';
const SKELETON_ROWS = 4;
const UPCOMING_WINDOW_DAYS = 7;

type UpcomingInvoicesPanelProps = {
  invoices: readonly UpcomingInvoice[] | undefined;
  today: string;
  hasError: boolean;
  onRetry: () => void;
  onExport: () => void;
};

export function UpcomingInvoicesPanel({
  invoices,
  today,
  hasError,
  onRetry,
  onExport,
}: UpcomingInvoicesPanelProps): ReactElement {
  let body: ReactElement;
  if (hasError) {
    body = <ErrorState message="Não foi possível carregar as mensalidades" onRetry={onRetry} />;
  } else if (invoices === undefined) {
    body = (
      <div aria-busy="true" className="flex flex-col gap-3 p-6">
        <span className="sr-only">Carregando mensalidades</span>
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    );
  } else if (invoices.length === 0) {
    body = (
      <EmptyState
        icon={Wallet}
        title="Nenhuma mensalidade a receber"
        description={`Não há vencimentos nos próximos ${UPCOMING_WINDOW_DAYS} dias.`}
      />
    );
  } else {
    body = <UpcomingInvoicesTable invoices={invoices} today={today} />;
  }

  return (
    <section
      aria-labelledby="upcoming-invoices-title"
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <header className="flex items-center justify-between gap-4 p-6">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="upcoming-invoices-title" className="text-base font-semibold text-foreground">
            Mensalidades a receber
          </h2>
          <p className="text-sm text-muted">{`Vencimentos dos próximos ${UPCOMING_WINDOW_DAYS} dias e os atrasados`}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="ghost"
            disabled={invoices === undefined || invoices.length === 0}
            onClick={onExport}
          >
            <Download aria-hidden="true" className="size-4" />
            Exportar CSV
          </Button>
          <Link
            href={SUBSCRIPTIONS_HREF}
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
          >
            Ver todas
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </header>
      <div className="flex flex-1 flex-col">{body}</div>
    </section>
  );
}
