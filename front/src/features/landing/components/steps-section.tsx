import type { ReactElement } from 'react';
import { STEPS } from '../constants/landing-content';
import { FadeIn } from './fade-in';

const STAGGER_STEP_S = 0.08;

export function StepsSection(): ReactElement {
  return (
    <section
      id="como-funciona"
      aria-labelledby="steps-title"
      className="border-t border-border py-20 md:py-28"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 md:px-10">
        <FadeIn className="flex max-w-2xl flex-col gap-4">
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            02 — Como funciona
          </p>
          <h2
            id="steps-title"
            className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl"
          >
            Do cadastro ao primeiro treino em minutos.
          </h2>
        </FadeIn>
        <ol className="grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-6">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <FadeIn
                delay={index * STAGGER_STEP_S}
                className="flex h-full flex-col gap-3 border-t-2 border-border pt-5"
              >
                <span className="font-mono text-xs text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="text-sm text-muted">{step.description}</p>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
