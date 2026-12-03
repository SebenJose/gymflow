import { ChevronRight } from 'lucide-react';
import { Fragment, type ReactElement, type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { BreadcrumbItem } from '@/stores/breadcrumb-store';
import { TrailItem } from './trail-item';

type TopbarProps = {
  crumbLabel: string | undefined;
  // Níveis depois do papel ("Gestão de planos" ou "Meus treinos › Treino A"); o último é a página.
  trail: readonly BreadcrumbItem[];
  // Busca global, à direita.
  search: ReactNode;
  // Sino de notificações, ao lado da busca (só montado no layout desktop).
  notifications: ReactNode;
};

// Só desktop: no mobile o cabeçalho é o MobileHeader. A linha inferior vai só até a área de conteúdo.
export function Topbar({ crumbLabel, trail, search, notifications }: TopbarProps): ReactElement {
  return (
    <header className="hidden h-16 shrink-0 items-center px-8 md:flex">
      <div className="flex h-full w-full items-center justify-between gap-6 border-b border-border">
        {crumbLabel === undefined ? (
          <Skeleton className="h-4 w-40" />
        ) : (
          <nav aria-label="Trilha de navegação" className="min-w-0">
            <ol className="flex items-center gap-2 text-sm">
              <li className="shrink-0 text-muted">{crumbLabel}</li>
              {trail.map((item, index) => (
                <Fragment key={`${index}-${item.label}`}>
                  <li aria-hidden className="shrink-0 text-muted">
                    <ChevronRight className="size-4" />
                  </li>
                  <TrailItem item={item} isCurrent={index === trail.length - 1} />
                </Fragment>
              ))}
            </ol>
          </nav>
        )}
        <div className="flex shrink-0 items-center gap-3">
          {notifications}
          {search}
        </div>
      </div>
    </header>
  );
}
