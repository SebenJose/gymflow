'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { useLandingAppHref } from '../hooks/use-landing-app-href';

export type LandingCtasVariant = 'header' | 'hero' | 'band';

type LandingCtasProps = {
  variant: LandingCtasVariant;
};

const LINK_BASE_CLASSES =
  'inline-flex items-center justify-center gap-2.5 font-semibold transition-colors';

const SIZE_CLASSES: Record<LandingCtasVariant, string> = {
  header: 'h-[34px] rounded-lg px-4 text-sm',
  hero: 'h-[52px] rounded-[10px] px-6 text-base xl:h-14 xl:px-7 xl:text-lg',
  band: 'h-[58px] rounded-xl px-7 text-[17px]',
};

const PRIMARY_CLASSES: Record<LandingCtasVariant, string> = {
  header: 'bg-primary text-primary-foreground hover:bg-primary/90',
  hero: 'bg-primary text-primary-foreground hover:bg-primary/90',
  // Na faixa, o fundo já é o primário: o botão inverte para o fundo da página.
  band: 'bg-background text-primary hover:bg-section',
};

const SIGNUP_LABELS: Record<LandingCtasVariant, string> = {
  header: 'Criar conta',
  hero: 'Começar a treinar',
  band: 'Criar conta grátis',
};

const GHOST_CLASSES = 'h-[34px] px-3.5 text-sm font-medium text-foreground hover:text-primary';
const SECONDARY_CLASSES =
  'h-[52px] rounded-[10px] border border-border px-6 text-base font-medium xl:h-14 xl:px-7 xl:text-lg text-foreground hover:bg-surface';

// Client só pela sessão: os CTAs de visitante são iguais aos do servidor até a hidratação.
export function LandingCtas({ variant }: LandingCtasProps): ReactElement {
  const appHref = useLandingAppHref();
  const primaryClasses = cn(LINK_BASE_CLASSES, SIZE_CLASSES[variant], PRIMARY_CLASSES[variant]);
  const showArrow = variant !== 'header';

  if (appHref !== undefined) {
    return (
      <Link href={appHref} className={primaryClasses}>
        Ir para o app
        {showArrow ? <ArrowRight aria-hidden className="size-[18px]" /> : null}
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {variant === 'header' ? (
        <Link href="/login" className={cn(LINK_BASE_CLASSES, GHOST_CLASSES)}>
          Entrar
        </Link>
      ) : null}
      <Link href="/cadastro" className={primaryClasses}>
        {SIGNUP_LABELS[variant]}
        {showArrow ? <ArrowRight aria-hidden className="size-[18px]" /> : null}
      </Link>
      {variant === 'hero' ? (
        <Link href="#planos" className={cn(LINK_BASE_CLASSES, SECONDARY_CLASSES)}>
          Ver planos
        </Link>
      ) : null}
    </div>
  );
}
