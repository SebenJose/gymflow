import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { STEPS } from '../constants/landing-content';
import { LANDING_CONTAINER_CLASSES } from '../constants/landing-layout';
import { FadeIn } from './fade-in';
import { SectionHeading } from './section-heading';

const STAGGER_STEP_S = 0.08;

export function StepsSection(): ReactElement {
  return (
    <section
      id="como-funciona"
      aria-labelledby="steps-title"
      className="border-y border-border bg-section py-20 md:py-24"
    >
      <div className={`flex flex-col gap-14 ${LANDING_CONTAINER_CLASSES}`}>
        <SectionHeading
          eyebrow="01 — Como funciona"
          title="Do cadastro ao primeiro treino em minutos."
          titleId="steps-title"
        />
        <ol className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <FadeIn
                delay={index * STAGGER_STEP_S}
                className={cn(
                  'flex h-full flex-col gap-4 border-t-2 pt-6',
                  // O primeiro passo é o ponto de partida: só ele leva a borda de destaque.
                  index === 0 ? 'border-primary' : 'border-border',
                )}
              >
                <span className="font-mono text-sm font-semibold text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
                <p className="text-[15px] leading-[1.55] text-muted">{step.description}</p>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
