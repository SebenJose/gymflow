import { CalendarDays, CircleAlert, Users, Wallet } from 'lucide-react';
import type { ReactElement } from 'react';
import type { UseAsyncResult } from '@/lib/use-async';
import { toMetricState } from '../lib/metric-state';
import type { Overview } from '../schemas/overview-schema';
import {
  delinquencyTrend,
  formatCount,
  formatRevenue,
  newSubscriptionsTrend,
  revenueTrend,
} from '../utils/overview-view';
import { MetricCard } from './metric-card';

const OCCUPANCY_WINDOW_LABEL = 'média dos últimos 7 dias';

type OverviewMetricsProps = {
  overview: UseAsyncResult<Overview>;
};

// Os quatro KPIs do topo, com a tendência de cada um.
export function OverviewMetrics({ overview }: OverviewMetricsProps): ReactElement {
  const retry = overview.reload;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="Matrículas ativas"
        icon={Users}
        onRetry={retry}
        state={toMetricState(overview, ({ subscriptions }) => ({
          value: formatCount(subscriptions.active),
          trend: newSubscriptionsTrend(subscriptions.newThisMonth),
        }))}
      />
      <MetricCard
        label="Receita prevista"
        icon={Wallet}
        onRetry={retry}
        state={toMetricState(overview, ({ revenue, month }) => ({
          value: formatRevenue(revenue.currentMonthCents),
          trend: revenueTrend(revenue.currentMonthCents, revenue.previousMonthCents, month),
        }))}
      />
      <MetricCard
        label="Inadimplentes"
        icon={CircleAlert}
        onRetry={retry}
        state={toMetricState(overview, ({ subscriptions }) => ({
          value: formatCount(subscriptions.overdue),
          trend: delinquencyTrend(subscriptions.overdue, subscriptions.open),
        }))}
      />
      <MetricCard
        label="Ocupação das aulas"
        icon={CalendarDays}
        onRetry={retry}
        state={toMetricState(overview, ({ occupancy }) =>
          occupancy.averagePercent === null
            ? { value: '—', trend: { text: 'Sem aulas no período', tone: 'neutral' } }
            : {
                value: `${occupancy.averagePercent}%`,
                trend: { text: OCCUPANCY_WINDOW_LABEL, tone: 'neutral' },
              },
        )}
      />
    </div>
  );
}
