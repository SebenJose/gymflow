import Link from 'next/link';
import type { ReactElement } from 'react';

// Usado quando os planos não carregam ou a lista está vazia: texto neutro, sem mensagem de erro.
export function PlansSignupCta(): ReactElement {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-surface p-6 md:p-8">
      <p className="text-muted">Crie sua conta para contratar um plano.</p>
      <Link
        href="/cadastro"
        className="inline-flex h-11 items-center justify-center rounded-[10px] bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Começar agora
      </Link>
    </div>
  );
}
