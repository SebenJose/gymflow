import type { ReactElement } from 'react';
import type { Plan } from '../schemas/plan-schema';
import { planAction } from '../utils/plan-change';
import { PlanCard } from './plan-card';

type PlanGridProps = {
  plans: readonly Plan[];
  // Plano e preço da matrícula aberta; sem ela, todos os cartões oferecem "Contratar".
  current: { planId: string; priceCents: number } | undefined;
  isDisabled: boolean;
  onSelect: (plan: Plan) => void;
};

export function PlanGrid({ plans, current, isDisabled, onSelect }: PlanGridProps): ReactElement {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {plans.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          action={plan.id === current?.planId ? undefined : planAction(plan, current?.priceCents)}
          isDisabled={isDisabled}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
