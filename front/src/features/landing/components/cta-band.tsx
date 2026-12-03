import type { ReactElement } from 'react';
import { LANDING_CONTAINER_CLASSES } from '../constants/landing-layout';
import { FadeIn } from './fade-in';
import { LandingCtas } from './landing-ctas';

export function CtaBand(): ReactElement {
  return (
    <section aria-labelledby="cta-title" className={`pb-20 md:pb-24 ${LANDING_CONTAINER_CLASSES}`}>
      <FadeIn className="flex flex-col gap-8 rounded-3xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-16">
        <div className="flex max-w-[820px] flex-col gap-3">
          <h2
            id="cta-title"
            className="text-[28px] leading-[1.05] font-semibold tracking-[-0.8px] md:text-[40px] md:tracking-[-1.2px]"
          >
            Pronto para trocar a planilha pelo app?
          </h2>
          <p className="text-lg text-primary-foreground/85">
            Crie sua conta de aluno agora. Leva menos de um minuto.
          </p>
        </div>
        <LandingCtas variant="band" />
      </FadeIn>
    </section>
  );
}
