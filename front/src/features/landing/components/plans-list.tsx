'use client';

import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useActivePlans } from '../hooks/use-landing-plans';
import { PlanCard } from './plan-card';
import { PlansSignupCta } from './plans-signup-cta';

const PLACEHOLDER_KEYS = ['first', 'second', 'third'] as const;

// Erro de rede ou lista vazia caem no CTA de cadastro, sem mensagem de erro para o visitante.
export function PlansList(): ReactElement {
  const { data, isLoading, error } = useActivePlans();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {PLACEHOLDER_KEYS.map((key) => (
          <Skeleton key={key} className="h-48" />
        ))}
      </div>
    );
  }

  if (error !== undefined || data === undefined || data.length === 0) {
    return <PlansSignupCta />;
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6">
      {data.map((plan) => (
        <PlanCard key={plan.id} plan={plan} />
      ))}
    </div>
  );
}
