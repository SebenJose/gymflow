'use client';

import { listPlans, type Plan } from '@/features/plans';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';

function isActivePlan(plan: Plan): boolean {
  return plan.isActive;
}

async function loadActivePlans(): Promise<Plan[]> {
  const plans = await listPlans();
  return plans.filter(isActivePlan);
}

// GET /plans é público e devolve só os ativos ao visitante. O filtro fica no cliente para que
// um admin logado (que recebe também os desativados) veja na landing só os planos ativos.
export function useActivePlans(): UseAsyncResult<Plan[]> {
  return useAsync(loadActivePlans);
}
