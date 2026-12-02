import type { ReactElement } from 'react';
import { formatCents } from '@/lib/format';
import type { Plan } from '@/features/plans';

type PlanCardProps = {
  plan: Plan;
};

export function PlanCard({ plan }: PlanCardProps): ReactElement {
  return (
    <article className="flex h-full flex-col gap-5 rounded-2xl border border-border bg-surface p-6">
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-semibold text-foreground">{plan.name}</h3>
        {plan.description ? <p className="text-sm text-muted">{plan.description}</p> : null}
      </div>
      <p className="mt-auto flex items-baseline gap-1">
        <span className="text-3xl font-semibold text-foreground">
          {formatCents(plan.monthlyPriceCents)}
        </span>
        <span className="text-sm text-muted">/mês</span>
      </p>
      <p className="text-sm text-muted">Duração: {plan.durationMonths} meses</p>
    </article>
  );
}
