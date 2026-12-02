import { getAcademyToday } from '@/features/workouts';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import { getOccupancyRange } from '../lib/overview-metrics';
import type { OverviewClass } from '../schemas/overview-class-schema';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { listOverviewClasses } from '../services/overview-service';
import { listSubscriptions } from '../services/subscriptions-admin-service';

export type UseOverviewResult = {
  subscriptions: UseAsyncResult<AdminSubscription[]>;
  classes: UseAsyncResult<OverviewClass[]>;
};

// Cada bloco carrega sozinho: a falha de um não derruba os outros.
function loadSubscriptions(): Promise<AdminSubscription[]> {
  return listSubscriptions('all');
}

function loadRecentClasses(): Promise<OverviewClass[]> {
  return listOverviewClasses(getOccupancyRange(getAcademyToday()));
}

export function useOverview(): UseOverviewResult {
  const subscriptions = useAsync(loadSubscriptions);
  const classes = useAsync(loadRecentClasses);
  return { subscriptions, classes };
}
