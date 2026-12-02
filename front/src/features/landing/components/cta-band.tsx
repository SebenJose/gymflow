import type { ReactElement } from 'react';
import { FadeIn } from './fade-in';
import { LandingCtas } from './landing-ctas';

export function CtaBand(): ReactElement {
  return (
    <section
      aria-labelledby="cta-title"
      className="mx-auto w-full max-w-6xl px-5 pb-20 md:px-10 md:pb-28"
    >
      <FadeIn className="flex flex-col gap-6 rounded-3xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-12">
        <div className="flex flex-col gap-2">
          <h2 id="cta-title" className="text-2xl font-semibold tracking-tight md:text-3xl">
            Pronto para trocar a planilha pelo app?
          </h2>
          <p className="text-sm opacity-80">
            Crie sua conta de aluno e comece pelo seu primeiro treino.
          </p>
        </div>
        <LandingCtas variant="band" />
      </FadeIn>
    </section>
  );
}
