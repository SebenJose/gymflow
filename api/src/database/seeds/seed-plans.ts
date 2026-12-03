import { Plan } from '../../modules/plans/entities/plan.entity.js';
import type { SeedScope } from './seed-context.js';
import { SEED_PLANS, type SeedPlanKey } from './seed-data.js';

export async function seedPlans({ manager }: SeedScope): Promise<Map<SeedPlanKey, Plan>> {
  const plans = new Map<SeedPlanKey, Plan>();
  for (const { key, ...data } of SEED_PLANS) {
    plans.set(
      key,
      await manager.save(manager.create(Plan, { ...data, benefits: [...data.benefits] })),
    );
  }
  return plans;
}
