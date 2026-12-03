'use client';

import { listPlans, type Plan } from '@/features/plans';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';

function isActivePlan(plan: Plan): boolean {
  return plan.status === 'active';
}

async function loadActivePlans(): Promise<Plan[]> {
  const plans = await listPlans();
  return plans.filter(isActivePlan);
}

// GET /plans é público e já devolve só os ativos. O filtro no cliente é uma segunda garantia de
// que a vitrine nunca mostra rascunho ou inativo.
export function useActivePlans(): UseAsyncResult<Plan[]> {
  return useAsync(loadActivePlans);
}
