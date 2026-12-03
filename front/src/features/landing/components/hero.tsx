import type { ReactElement } from 'react';
import { HERO_BENEFITS } from '../constants/landing-content';
import { LANDING_CONTAINER_CLASSES } from '../constants/landing-layout';
import { FadeIn } from './fade-in';
import { HeroPreview } from './hero-preview';
import { LandingCtas } from './landing-ctas';

export function Hero(): ReactElement {
  return (
    <section
      aria-labelledby="hero-title"
      className={`grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[1fr_560px] lg:gap-16 lg:pt-[72px] lg:pb-24 xl:grid-cols-[1fr_680px] xl:gap-20 2xl:grid-cols-[1fr_760px] ${LANDING_CONTAINER_CLASSES}`}
    >
      <FadeIn className="flex flex-col gap-7 xl:gap-9">
        <h1
          id="hero-title"
          className="max-w-[820px] text-[40px] leading-[1.05] font-semibold tracking-[-1.2px] text-balance text-foreground md:text-[56px] md:tracking-[-1.7px] xl:text-[64px] xl:tracking-[-2px]"
        >
          Sua academia inteira cabe no bolso do aluno.
        </h1>
        <p className="max-w-[540px] text-lg leading-[1.55] text-muted xl:max-w-[640px] xl:text-xl">
          O gymflow junta matrícula, ficha de treino, agenda de aulas coletivas e histórico de
          frequência. O aluno treina com tudo na mão; o instrutor acompanha; a gestão enxerga a
          academia inteira.
        </p>
        <LandingCtas variant="hero" />
        <ul className="grid max-w-[720px] grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
          {HERO_BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <li
                key={benefit.title}
                className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-col sm:items-start"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="font-semibold text-foreground">{benefit.title}</span>
                  <span className="text-sm text-muted">{benefit.caption}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </FadeIn>
      <FadeIn delay={0.1}>
        <HeroPreview />
      </FadeIn>
    </section>
  );
}
