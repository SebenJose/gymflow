import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { SubscriptionSummary } from '../schemas/subscription-schema';

const NUMBER_FORMAT = new Intl.NumberFormat('pt-BR');

type SummaryItem = { key: keyof SubscriptionSummary; label: string; barClass: string };

const ITEMS: readonly SummaryItem[] = [
  { key: 'active', label: 'Ativas', barClass: 'bg-success' },
  { key: 'pending', label: 'Pendentes', barClass: 'bg-foreground' },
  { key: 'overdue', label: 'Inadimplentes', barClass: 'bg-danger' },
  { key: 'cancelledRecently', label: 'Canceladas (30d)', barClass: 'bg-muted' },
];

type SubscriptionsSummaryProps = {
  // undefined enquanto carrega ou se falhou; o "Tentar de novo" da lista também recarrega os cartões.
  summary: SubscriptionSummary | undefined;
  hasFailed: boolean;
};

const UNAVAILABLE = '—';

// Faixa dos 4 cartões do topo; as contagens respeitam o filtro de plano.
export function SubscriptionsSummary({
  summary,
  hasFailed,
}: SubscriptionsSummaryProps): ReactElement {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface lg:grid-cols-4">
      {ITEMS.map(({ key, label, barClass }) => (
        <div
          key={key}
          className="flex gap-3 border-border p-5 not-last:max-lg:odd:border-r lg:not-last:border-r max-lg:[&:nth-child(-n+2)]:border-b"
        >
          <span aria-hidden="true" className={`w-[3px] shrink-0 rounded-full ${barClass}`} />
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-[28px] leading-none font-semibold tracking-[-0.8px] text-foreground tabular-nums">
              {summary !== undefined ? NUMBER_FORMAT.format(summary[key]) : null}
              {summary === undefined && hasFailed ? UNAVAILABLE : null}
              {summary === undefined && !hasFailed ? <Skeleton className="h-7 w-16" /> : null}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
