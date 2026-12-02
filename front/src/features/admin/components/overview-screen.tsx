'use client';

import { CircleAlert, Users, Wallet, CalendarDays } from 'lucide-react';
import type { ReactElement } from 'react';
import { getAcademyToday } from '@/features/workouts';
import { formatCents } from '@/lib/format';
import { useOverview } from '../hooks/use-overview';
import {
  OCCUPANCY_WINDOW_DAYS,
  countActiveSubscriptions,
  countDelinquentSubscriptions,
  formatCount,
  getAverageOccupancyPercent,
  getModalityOccupancy,
  getUpcomingInvoices,
  sumExpectedRevenueCents,
} from '../lib/overview-metrics';
import { toMetricState } from '../lib/metric-state';
import { MetricCard } from './metric-card';
import { OccupancyList } from './occupancy-list';
import { UpcomingInvoicesPanel } from './upcoming-invoices-panel';

// Visão geral do admin. Cada bloco tem o próprio carregamento, erro e vazio.
export function OverviewScreen(): ReactElement {
  const { subscriptions, classes } = useOverview();
  const today = getAcademyToday();
  const subscriptionsHasError = subscriptions.error !== undefined;
  const classesHasError = classes.error !== undefined;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Matrículas ativas"
          icon={Users}
          onRetry={subscriptions.reload}
          state={toMetricState(subscriptions, (list) => ({
            value: formatCount(countActiveSubscriptions(list)),
          }))}
        />
        <MetricCard
          label="Receita prevista"
          icon={Wallet}
          onRetry={subscriptions.reload}
          state={toMetricState(subscriptions, (list) => ({
            value: formatCents(sumExpectedRevenueCents(list)),
          }))}
        />
        <MetricCard
          label="Inadimplentes"
          icon={CircleAlert}
          onRetry={subscriptions.reload}
          state={toMetricState(subscriptions, (list) => ({
            value: formatCount(countDelinquentSubscriptions(list, today)),
          }))}
        />
        <MetricCard
          label="Ocupação das aulas"
          icon={CalendarDays}
          onRetry={classes.reload}
          state={toMetricState(classes, (list) => {
            const average = getAverageOccupancyPercent(list);
            if (average === undefined) return { value: '—', detail: 'Sem aulas no período' };
            return {
              value: `${average}%`,
              detail: `média dos últimos ${OCCUPANCY_WINDOW_DAYS} dias`,
            };
          })}
        />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <UpcomingInvoicesPanel
          invoices={
            subscriptions.data === undefined
              ? undefined
              : getUpcomingInvoices(subscriptions.data, today)
          }
          hasError={subscriptionsHasError}
          onRetry={subscriptions.reload}
        />
        <OccupancyList
          modalities={classes.data === undefined ? undefined : getModalityOccupancy(classes.data)}
          hasError={classesHasError}
          onRetry={classes.reload}
        />
      </div>
    </div>
  );
}
