import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  planSchema,
  subscriptionSchema,
  type Plan,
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
