import type { ReactElement } from 'react';
import type { Plan } from '../schemas/plan-schema';
import { PlanCard } from './plan-card';

type PlanGridProps = {
  plans: readonly Plan[];
  currentPlanId: string | undefined;
  canContract: boolean;
  onSelect: (plan: Plan) => void;
};

export function PlanGrid({
  plans,
  currentPlanId,
  canContract,
  onSelect,
}: PlanGridProps): ReactElement {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {plans.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          isCurrent={plan.id === currentPlanId}
          canContract={canContract}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
