'use client';

import { ChevronLeft } from 'lucide-react';
import type { ReactElement } from 'react';
import { useGoBack } from '@/components/layout/use-go-back';

// As telas de autenticação não têm o shell do app; sem este botão, quem chega pela landing ou
// por outra tela só sai pelo botão do navegador. Sem histórico interno, useGoBack leva à raiz.
export function AuthBackButton(): ReactElement {
  const goBack = useGoBack();

  return (
    <button
      type="button"
      onClick={goBack}
      className="absolute top-6 left-4 flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none md:left-[120px]"
    >
      <ChevronLeft aria-hidden="true" className="size-4" />
      Voltar
    </button>
  );
}
