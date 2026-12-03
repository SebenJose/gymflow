import { ChevronRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

type TopbarProps = {
  crumbLabel: string | undefined;
  pageTitle: string | undefined;
};

// Só desktop: no mobile o cabeçalho é o MobileHeader. A linha inferior vai só até a área de conteúdo.
export function Topbar({ crumbLabel, pageTitle }: TopbarProps): ReactElement {
  return (
    <header className="hidden h-16 shrink-0 items-center px-10 md:flex">
      <div className="flex h-full w-full items-center border-b border-border">
        {crumbLabel === undefined ? (
          <Skeleton className="h-4 w-40" />
        ) : (
          <nav aria-label="Trilha de navegação">
            <ol className="flex items-center gap-2 text-sm">
              <li className="text-muted">{crumbLabel}</li>
              {pageTitle === undefined ? null : (
                <>
                  <li aria-hidden className="text-muted">
                    <ChevronRight className="size-4" />
                  </li>
                  <li aria-current="page" className="text-foreground">
                    {pageTitle}
                  </li>
                </>
              )}
            </ol>
          </nav>
        )}
      </div>
    </header>
  );
}
