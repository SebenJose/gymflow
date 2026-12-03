import type { ReactElement } from 'react';
import { LANDING_CONTAINER_CLASSES } from '../constants/landing-layout';
import { PlansList } from './plans-list';
import { SectionHeading } from './section-heading';

// GET /plans é público: visitante e usuário logado veem a mesma lista de planos ativos,
// sem depender de a sessão ter sido hidratada.
export function PlansSection(): ReactElement {
  return (
    <section
      id="planos"
      aria-labelledby="plans-title"
      className={`flex flex-col gap-14 py-20 md:py-[120px] ${LANDING_CONTAINER_CLASSES}`}
    >
      <SectionHeading
        eyebrow="02 — Planos"
        title="Escolha como quer treinar."
        titleId="plans-title"
      />
      <PlansList />
    </section>
  );
}
