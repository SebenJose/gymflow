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

// Só deve ser montado com sessão hidratada: GET /plans exige JWT.
export function useActivePlans(): UseAsyncResult<Plan[]> {
  return useAsync(loadActivePlans);
}
