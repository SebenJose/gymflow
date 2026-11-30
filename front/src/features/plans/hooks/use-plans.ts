'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Plan, Subscription } from '../schemas/plan-schema';
import { listMySubscriptions, listPlans } from '../services/plans-service';

export type UseMySubscriptionsResult = UseAsyncResult<Subscription[]> & {
  openSubscription: Subscription | undefined;
};

export function usePlans(): UseAsyncResult<Plan[]> {
  return useAsync(listPlans);
}

// A API recusa nova contratação enquanto há matrícula ativa ou suspensa, então só essa conta como aberta.
function isOpenSubscription(subscription: Subscription): boolean {
  return subscription.status !== 'cancelled';
}

export function useMySubscriptions(): UseMySubscriptionsResult {
  const result = useAsync(listMySubscriptions);
  return {
    ...result,
    openSubscription: result.data?.find(isOpenSubscription),
  };
}
