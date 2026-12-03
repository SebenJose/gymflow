import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { MetricState } from '../lib/metric-state';
import { MetricTrend } from './metric-trend';

type MetricCardProps = {
  label: string;
  icon: LucideIcon;
  state: MetricState;
  onRetry: () => void;
};

export function MetricCard({ label, icon: Icon, state, onRetry }: MetricCardProps): ReactElement {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted">{label}</span>
        <Icon aria-hidden="true" className="size-4 shrink-0 text-muted" />
      </div>
      {state.status === 'loading' ? <Skeleton className="h-9 w-28" /> : null}
      {state.status === 'error' ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-danger">Não foi possível carregar</p>
          <Button type="button" variant="secondary" onClick={onRetry}>
            Tentar de novo
          </Button>
        </div>
      ) : null}
      {state.status === 'ready' ? (
        <div className="flex flex-col gap-1">
          <span className="text-[28px] font-semibold tracking-[-0.8px] text-foreground tabular-nums">
            {state.value}
          </span>
          {state.trend === undefined ? null : <MetricTrend trend={state.trend} />}
        </div>
      ) : null}
    </Card>
  );
}
