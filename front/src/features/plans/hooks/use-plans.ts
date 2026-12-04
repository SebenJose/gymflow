'use client';

import { getAcademyToday } from '@/lib/academy-time';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Plan, Subscription } from '../schemas/plan-schema';
import { listMySubscriptions, listPlans } from '../services/plans-service';

export type UseMySubscriptionsResult = UseAsyncResult<Subscription[]> & {
  openSubscription: Subscription | undefined;
  // Cancelada pelo aluno com o acesso ainda valendo (até `accessUntil`).
  endingSubscription: Subscription | undefined;
};

export function usePlans(): UseAsyncResult<Plan[]> {
  return useAsync(listPlans);
}

// A API recusa nova contratação enquanto há matrícula ativa ou suspensa, então só essa conta como aberta.
function isOpenSubscription(subscription: Subscription): boolean {
  return subscription.status !== 'cancelled';
}

function isEnding(subscription: Subscription, today: string): boolean {
  return (
    subscription.status === 'cancelled' &&
    subscription.accessUntil !== null &&
    today <= subscription.accessUntil
  );
}

export function useMySubscriptions(): UseMySubscriptionsResult {
  const result = useAsync(listMySubscriptions);
  const today = getAcademyToday();
  return {
    ...result,
    openSubscription: result.data?.find(isOpenSubscription),
    endingSubscription: result.data?.find((subscription) => isEnding(subscription, today)),
  };
}
