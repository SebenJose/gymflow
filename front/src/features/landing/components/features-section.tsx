import type { ReactElement } from 'react';
import { PROFILE_HIGHLIGHTS } from '../constants/landing-content';
import { FadeIn } from './fade-in';
import { ProfileHighlightCard } from './profile-highlight-card';

const STAGGER_STEP_S = 0.08;

export function FeaturesSection(): ReactElement {
  return (
    <section
      id="recursos"
      aria-labelledby="features-title"
      className="border-t border-border py-20 md:py-28"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 md:px-10">
        <FadeIn className="flex max-w-2xl flex-col gap-4">
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            01 — Perfis
          </p>
          <h2
            id="features-title"
            className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl"
          >
            Uma plataforma, três jeitos de usar.
          </h2>
          <p className="text-muted">
            Cada pessoa vê só o que precisa. O aluno não se perde em telas de gestão e o
            administrador não precisa abrir planilha.
          </p>
        </FadeIn>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PROFILE_HIGHLIGHTS.map((highlight, index) => (
            <FadeIn key={highlight.role} delay={index * STAGGER_STEP_S}>
              <ProfileHighlightCard highlight={highlight} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
