import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  planSchema,
  planSubscribersSchema,
  type Plan,
  type PlanStatus,
  type PlanSubscribers,
} from '../schemas/plan-schema';

const PLANS_PATH = '/plans';

// Corpo de POST/PATCH. `description: null` limpa a descrição no PATCH (o DTO aceita null como ausente).
export type PlanPayload = {
  name: string;
  description: string | null;
  monthlyPriceCents: number;
  durationMonths: number;
  status: PlanStatus;
  benefits: string[];
  isFeatured: boolean;
};

// Admin: inclui os planos em rascunho e inativos.
export function listAllPlans(): Promise<Plan[]> {
  return api.get(PLANS_PATH, z.array(planSchema), { includeUnavailable: true });
}

export function listSubscriberCounts(): Promise<PlanSubscribers[]> {
  return api.get(`${PLANS_PATH}/subscriber-counts`, z.array(planSubscribersSchema));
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
