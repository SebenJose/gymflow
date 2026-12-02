'use client';

import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useSessionStore } from '@/stores/session-store';
import { FadeIn } from './fade-in';
import { PlansList } from './plans-list';
import { PlansSignupCta } from './plans-signup-cta';

// Sem sessão a API recusa GET /plans (exige JWT): não há requisição, só o CTA de cadastro.
// Antes da hidratação ainda não se sabe se há sessão: mostra um placeholder discreto.
export function PlansSection(): ReactElement {
  const hydrated = useSessionStore((state) => state.hydrated);
  const isSignedIn = useSessionStore((state) => state.user !== null);

  return (
    <section
      id="planos"
      aria-labelledby="plans-title"
      className="border-t border-border py-20 md:py-28"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 md:px-10">
        <FadeIn className="flex max-w-2xl flex-col gap-4">
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            03 — Planos
          </p>
          <h2
            id="plans-title"
            className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl"
          >
            Escolha como quer treinar.
          </h2>
          <p className="text-muted">Compare os planos e escolha o que combina com a sua rotina.</p>
        </FadeIn>
        {!hydrated ? <Skeleton className="h-48" /> : null}
        {hydrated && !isSignedIn ? <PlansSignupCta /> : null}
        {hydrated && isSignedIn ? <PlansList /> : null}
      </div>
    </section>
  );
}
