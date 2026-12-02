import Link from 'next/link';
import type { ReactElement } from 'react';

// Usado sem sessão e quando os planos não carregam: o visitante só vê o convite para o cadastro.
export function PlansSignupCta(): ReactElement {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-surface p-6 md:p-8">
      <p className="text-muted">Crie sua conta para ver os planos disponíveis e contratar o seu.</p>
      <Link
        href="/cadastro"
        className="inline-flex h-11 items-center justify-center rounded-[10px] bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Começar agora
      </Link>
    </div>
  );
}
