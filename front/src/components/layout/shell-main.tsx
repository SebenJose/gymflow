import type { ReactElement, ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';

type ShellMainProps = {
  isReady: boolean;
  hasBottomNav: boolean;
  children: ReactNode;
};

// Área de conteúdo do shell. Com a barra inferior (aluno no mobile), reserva espaço para ela.
export function ShellMain({ isReady, hasBottomNav, children }: ShellMainProps): ReactElement {
  return (
    <main className={cn('flex-1 px-5 py-4 md:px-10 md:py-8', hasBottomNav && 'pb-28 md:pb-8')}>
      <div className="mx-auto w-full max-w-[1112px]">
        {isReady ? (
          children
        ) : (
          <div role="status">
            <span className="sr-only">Carregando</span>
            <Skeleton className="h-96 w-full" />
          </div>
        )}
      </div>
    </main>
  );
}
