'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useProfile } from '@/features/profile';
import type { ApiError } from '@/lib/api-error';
import type { UseAsyncResult } from '@/lib/use-async';
import type { Plan } from '../schemas/plan-schema';
import { usePlanCancellation, type UsePlanCancellationResult } from './use-plan-cancellation';
import { usePlanChange, type UsePlanChangeResult } from './use-plan-change';
import { useMySubscriptions, usePlans, type UseMySubscriptionsResult } from './use-plans';
import { useSubscribe, type UseSubscribeResult } from './use-subscribe';

export type UsePlansScreenResult = {
  plans: UseAsyncResult<Plan[]>;
  subscriptions: UseMySubscriptionsResult;
  subscribe: UseSubscribeResult;
  change: UsePlanChangeResult;
  cancellation: UsePlanCancellationResult;
  // Sem CPF a contratação é recusada: o diálogo manda ao Perfil. Enquanto o perfil carrega, a API decide.
  needsCpf: boolean;
  currentPlanRef: RefObject<HTMLDivElement | null>;
  error: ApiError | undefined;
  retry: () => void;
  // Contratar quando não há matrícula aberta; trocar quando há.
  selectPlan: (plan: Plan) => void;
};

export function usePlansScreen(): UsePlansScreenResult {
  const plans = usePlans();
  const subscriptions = useMySubscriptions();
  const profile = useProfile();
  const { openSubscription } = subscriptions;
  const hasOpenSubscription = openSubscription !== undefined;
  const currentPlanRef = useRef<HTMLDivElement>(null);
  // Marcado ao contratar; o foco só vai para "Plano atual" quando a matrícula aparecer na recarga.
  const isFocusPending = useRef(false);
  const subscribe = useSubscribe(() => {
    isFocusPending.current = true;
    subscriptions.reload();
  });
  const change = usePlanChange(openSubscription, subscriptions.reload);
  const cancellation = usePlanCancellation(openSubscription, subscriptions.reload);

  useEffect(() => {
    if (!isFocusPending.current || !hasOpenSubscription) return;
    isFocusPending.current = false;
    currentPlanRef.current?.focus();
  }, [hasOpenSubscription]);

  return {
    plans,
    subscriptions,
    subscribe,
    change,
    cancellation,
    needsCpf: profile.data?.cpf === null,
    currentPlanRef,
    error: plans.error ?? subscriptions.error,
    retry: () => {
      plans.reload();
      subscriptions.reload();
    },
    selectPlan: hasOpenSubscription ? change.select : subscribe.select,
  };
}
