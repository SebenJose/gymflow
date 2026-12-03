'use client';

import { listAllPlans, type Plan } from '@/features/plans';
import { useAsync } from '@/lib/use-async';

export type PlanOption = Pick<
  Plan,
  'id' | 'name' | 'status' | 'monthlyPriceCents' | 'durationMonths'
>;

// Todos os planos, inclusive inativos (podem ter matrículas): o filtro usa todos, a troca só os ativos.
// Falha só deixa "Todos os planos" no filtro e nenhuma opção na troca.
export function usePlanOptions(): readonly PlanOption[] {
  const { data } = useAsync(listAllPlans);
  return data ?? [];
}
