'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactElement } from 'react';
import { hasInternalHistory } from './navigation-history';
import { useRoleHome } from './use-role-home';

const ACTION_BASE_CLASSES =
  'inline-flex h-11 cursor-pointer items-center rounded-[10px] px-4 text-sm font-semibold transition-colors';
const SECONDARY_CLASSES = 'border border-border text-foreground hover:bg-surface';
const PRIMARY_CLASSES = 'bg-primary text-primary-foreground hover:bg-primary/90';

// O destino do início depende da sessão (papel), por isso a lógica fica aqui e não na página.
export function StatusActions(): ReactElement {
  const router = useRouter();
  const homeHref = useRoleHome();

  function handleBack(): void {
    if (hasInternalHistory()) {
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
