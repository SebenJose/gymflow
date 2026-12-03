import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { PlanBenefits, type Plan } from '@/features/plans';
import { cn } from '@/lib/cn';
import { formatCents } from '@/lib/format';

type PlanCardProps = {
  plan: Plan;
};

export function PlanCard({ plan }: PlanCardProps): ReactElement {
  return (
    <article
      className={cn(
        'flex h-full flex-col gap-5 rounded-2xl border bg-surface p-6',
        plan.isFeatured ? 'border-primary' : 'border-border',
      )}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl font-semibold text-foreground">{plan.name}</h3>
          {plan.isFeatured ? <Badge tone="primary">Mais popular</Badge> : null}
        </div>
        {plan.description ? <p className="text-sm text-muted">{plan.description}</p> : null}
      </div>
      <PlanBenefits benefits={plan.benefits} />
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
