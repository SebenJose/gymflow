'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactElement } from 'react';

const ACTION_BASE_CLASSES =
  'inline-flex h-11 cursor-pointer items-center rounded-[10px] px-4 text-sm font-semibold transition-colors';
const SECONDARY_CLASSES = 'border border-border text-foreground hover:bg-surface';
const PRIMARY_CLASSES = 'bg-primary text-primary-foreground hover:bg-primary/90';

type StatusActionsProps = {
  homeHref: string;
};

// Sem histórico anterior (página aberta direto pela URL), "Voltar" leva ao início.
export function StatusActions({ homeHref }: StatusActionsProps): ReactElement {
  const router = useRouter();

  function handleBack(): void {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(homeHref);
    }
  }

  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={handleBack}
        className={`${ACTION_BASE_CLASSES} ${SECONDARY_CLASSES}`}
      >
        Voltar
      </button>
      <Link href={homeHref} className={`${ACTION_BASE_CLASSES} ${PRIMARY_CLASSES}`}>
        Ir para o início
      </Link>
    </div>
  );
}
