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
  'inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors';

const SIZE_CLASSES: Record<LandingCtasVariant, string> = {
  header: 'h-9 px-3 text-sm',
  hero: 'h-12 px-5 text-[15px]',
  band: 'h-12 px-5 text-[15px]',
};

const PRIMARY_CLASSES: Record<LandingCtasVariant, string> = {
  header: 'bg-primary text-primary-foreground hover:bg-primary/90',
  hero: 'bg-primary text-primary-foreground hover:bg-primary/90',
  // Na faixa, o fundo já é o primário: o botão inverte para o fundo da página.
  band: 'bg-background text-foreground hover:bg-surface',
};

const GHOST_CLASSES = 'text-foreground hover:bg-surface';
const SECONDARY_CLASSES =
  'border border-border-strong bg-surface text-foreground hover:bg-surface-2';

// Client só pela sessão: os CTAs de visitante são iguais aos do servidor até a hidratação.
export function LandingCtas({ variant }: LandingCtasProps): ReactElement {
  const appHref = useLandingAppHref();
  const sizeClass = SIZE_CLASSES[variant];

  if (appHref !== undefined) {
    return (
      <Link href={appHref} className={cn(LINK_BASE_CLASSES, sizeClass, PRIMARY_CLASSES[variant])}>
        Ir para o app
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 md:gap-3">
      {variant === 'header' ? (
        <Link href="/login" className={cn(LINK_BASE_CLASSES, sizeClass, GHOST_CLASSES)}>
          Entrar
        </Link>
      ) : null}
      <Link href="/cadastro" className={cn(LINK_BASE_CLASSES, sizeClass, PRIMARY_CLASSES[variant])}>
        Começar agora
        <ArrowRight aria-hidden className="size-4" />
      </Link>
      {variant === 'hero' ? (
        <Link href="#planos" className={cn(LINK_BASE_CLASSES, sizeClass, SECONDARY_CLASSES)}>
          Ver planos
        </Link>
      ) : null}
    </div>
  );
}
