import { ChevronRight, Menu } from 'lucide-react';
import type { ReactElement, RefObject } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { MOBILE_MENU_ID } from './use-mobile-menu';

type TopbarProps = {
  roleLabel: string | undefined;
  pageTitle: string | undefined;
  isMenuOpen: boolean;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  onMenuOpen: () => void;
};

export function Topbar({
  roleLabel,
  pageTitle,
  isMenuOpen,
  menuButtonRef,
  onMenuOpen,
}: TopbarProps): ReactElement {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4 md:px-10">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={onMenuOpen}
        aria-label="Abrir menu"
        aria-expanded={isMenuOpen}
        aria-controls={MOBILE_MENU_ID}
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border-strong text-foreground md:hidden"
      >
        <Menu aria-hidden className="size-4" />
      </button>
      {roleLabel === undefined ? (
        <Skeleton className="h-4 w-40" />
      ) : (
        <nav aria-label="Trilha de navegação">
          <ol className="flex items-center gap-2 text-sm">
            <li className="text-muted">{roleLabel}</li>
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
    </header>
  );
}
