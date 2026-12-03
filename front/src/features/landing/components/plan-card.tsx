import Link from 'next/link';
import type { ReactElement } from 'react';
import { PlanBenefits, type Plan } from '@/features/plans';
import { cn } from '@/lib/cn';
import { PlanPrice } from './plan-price';

type PlanCardProps = {
  plan: Plan;
};

const SIGNUP_HREF = '/cadastro';

export function PlanCard({ plan }: PlanCardProps): ReactElement {
  return (
    <article
      className={cn(
        'flex flex-col gap-7 rounded-[20px] border p-6 md:p-8',
        plan.isFeatured
          ? 'border-primary bg-surface-2 bg-[radial-gradient(160%_90%_at_50%_0%,color-mix(in_srgb,var(--color-primary)_13%,transparent),transparent)]'
          : 'border-border bg-surface',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-semibold text-foreground">{plan.name}</h3>
        {plan.isFeatured ? (
          <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
            Mais popular
          </span>
        ) : null}
      </div>
      {/* Duas linhas reservadas: preço e benefícios ficam na mesma altura em todos os cartões. */}
      {plan.description ? (
        <p className="-mt-2 line-clamp-2 min-h-[2lh] text-[15px] text-muted">{plan.description}</p>
      ) : null}
      <PlanPrice cents={plan.monthlyPriceCents} />
      {plan.benefits.length > 0 ? (
        <div className="border-t border-border pt-6">
          <PlanBenefits benefits={plan.benefits} />
        </div>
      ) : null}
      <Link
        href={SIGNUP_HREF}
        className={cn(
          'mt-auto inline-flex h-12 items-center justify-center rounded-[10px] text-[15px] font-semibold transition-colors',
          plan.isFeatured
            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
            : 'border border-border text-foreground hover:bg-surface-2',
        )}
      >
        Assinar {plan.name}
      </Link>
    </article>
  );
}
