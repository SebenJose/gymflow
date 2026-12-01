import { z } from 'zod';
import { api } from '@/lib/api-client';
import { planSchema, type Plan } from '../schemas/plan-schema';

const PLANS_PATH = '/plans';

// Corpo de POST/PATCH. `description: null` limpa a descrição no PATCH (o DTO aceita null como ausente).
export type PlanPayload = {
  name: string;
  description: string | null;
  monthlyPriceCents: number;
  durationMonths: number;
  isActive: boolean;
};

export function listAllPlans(): Promise<Plan[]> {
  return api.get(PLANS_PATH, z.array(planSchema), { includeInactive: true });
}

export function createPlan(payload: PlanPayload): Promise<Plan> {
  return api.post(PLANS_PATH, planSchema, payload);
}

export function updatePlan(planId: string, payload: Partial<PlanPayload>): Promise<Plan> {
  return api.patch(`${PLANS_PATH}/${encodeURIComponent(planId)}`, planSchema, payload);
}

export function deletePlan(planId: string): Promise<void> {
  return api.delete(`${PLANS_PATH}/${encodeURIComponent(planId)}`);
}
