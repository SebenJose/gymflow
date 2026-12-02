import type { ReactElement } from 'react';
import { HERO_STATS } from '../constants/landing-content';
import { FadeIn } from './fade-in';
import { HeroPreview } from './hero-preview';
import { LandingCtas } from './landing-ctas';

export function Hero(): ReactElement {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 py-16 md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-16 md:px-10 md:py-24"
    >
      <FadeIn className="flex flex-col gap-6">
        <h1
          id="hero-title"
          className="text-4xl leading-[1.05] font-semibold tracking-tight text-foreground md:text-6xl"
        >
          Sua academia inteira cabe no bolso do aluno.
        </h1>
        <p className="max-w-xl text-lg text-muted">
          O gymflow junta matrícula, ficha de treino, agenda de aulas coletivas e histórico de
          frequência. O aluno treina com tudo na mão, o instrutor acompanha e a gestão enxerga toda
          a academia.
        </p>
        <LandingCtas variant="hero" />
        <dl className="grid grid-cols-3 gap-4 border-t border-border pt-6">
          {HERO_STATS.map((stat) => (
            <div key={stat.caption} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-xs text-muted md:text-sm">{stat.caption}</dt>
              <dd className="text-xl font-semibold text-foreground md:text-2xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </FadeIn>
      <FadeIn delay={0.1}>
        <HeroPreview />
      </FadeIn>
    </section>
  );
}
