import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  planChangePreviewSchema,
  planSchema,
  subscriptionSchema,
  type Plan,
  type PlanChangePreview,
  type Subscription,
} from '../schemas/plan-schema';

const PLANS_PATH = '/plans';
const SUBSCRIPTIONS_PATH = '/subscriptions';
const MY_SUBSCRIPTIONS_PATH = '/subscriptions/me';

export function listPlans(): Promise<Plan[]> {
  return api.get(PLANS_PATH, z.array(planSchema));
}

export function listMySubscriptions(): Promise<Subscription[]> {
  return api.get(MY_SUBSCRIPTIONS_PATH, z.array(subscriptionSchema));
}

export function subscribe(planId: string): Promise<Subscription> {
  return api.post(SUBSCRIPTIONS_PATH, subscriptionSchema, { planId });
}

const subscriptionPath = (subscriptionId: string): string =>
  `${SUBSCRIPTIONS_PATH}/${encodeURIComponent(subscriptionId)}`;

export function previewPlanChange(
  subscriptionId: string,
  planId: string,
): Promise<PlanChangePreview> {
  return api.get(
    `${subscriptionPath(subscriptionId)}/plan-change-preview`,
    planChangePreviewSchema,
    {
      planId,
    },
  );
}

/** Troca com diferença proporcional: a API responde a matrícula nova. */
export function changePlan(subscriptionId: string, planId: string): Promise<Subscription> {
  return api.post(`${subscriptionPath(subscriptionId)}/plan-change`, subscriptionSchema, {
    planId,
  });
}

/** Cancela o próprio plano; o acesso continua até `accessUntil`. */
export function cancelPlan(subscriptionId: string): Promise<Subscription> {
  return api.post(`${subscriptionPath(subscriptionId)}/cancellation`, subscriptionSchema);
}
