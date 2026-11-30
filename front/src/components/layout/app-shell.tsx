'use client';

import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { ROLE_LABEL } from '@/lib/roles';
import { findActiveNavItem, getAllowedRoles, NAV_ITEMS } from './nav-config';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { useMobileMenu, MOBILE_MENU_ID } from './use-mobile-menu';
import { useSessionGuard } from './use-session-guard';

type AppShellProps = {
  children: ReactNode;
};

const SKELETON_NAV_ROWS = 6;

const SIDEBAR_BASE_CLASSES =
  'fixed top-0 left-0 z-50 flex h-dvh w-[248px] shrink-0 flex-col border-r border-border bg-section duration-200 md:sticky md:visible md:translate-x-0';
// Abrir não transiciona visibility: com ela em transição o painel segue invisível e o foco não entra.
// Só fechar anima a saída (visibility some no fim do movimento).
const SIDEBAR_OPEN_CLASSES = 'translate-x-0 transition-[translate]';
const SIDEBAR_CLOSED_CLASSES = 'invisible -translate-x-full transition-[translate,visibility]';

// Sem usuário autorizado o shell aparece como esqueleto: nem menu nem conteúdo protegido.
export function AppShell({ children }: AppShellProps): ReactElement {
  const pathname = usePathname();
  const guard = useSessionGuard(getAllowedRoles(pathname));
  const { isOpen, panelRef, buttonRef, open, close } = useMobileMenu();

  const user = guard.status === 'authorized' ? guard.user : undefined;
  const navItems = user === undefined ? undefined : NAV_ITEMS[user.role];
  const activeItem = navItems === undefined ? undefined : findActiveNavItem(navItems, pathname);

  return (
    <div className="flex min-h-dvh bg-background">
      <aside
        id={MOBILE_MENU_ID}
        ref={panelRef}
        tabIndex={-1}
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-label="Menu principal"
        className={cn(SIDEBAR_BASE_CLASSES, isOpen ? SIDEBAR_OPEN_CLASSES : SIDEBAR_CLOSED_CLASSES)}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Fechar menu"
          className="absolute top-4 right-4 flex size-10 cursor-pointer items-center justify-center rounded-lg text-foreground md:hidden"
        >
          <X aria-hidden className="size-4" />
        </button>
        {user !== undefined && navItems !== undefined ? (
          <Sidebar
            user={user}
            navItems={navItems}
            activeHref={activeItem?.href}
            onNavigate={close}
          />
        ) : (
          <div className="flex flex-col gap-2 p-4">
            <Skeleton className="mb-4 h-7 w-32" />
            {Array.from({ length: SKELETON_NAV_ROWS }, (_, index) => (
              <Skeleton key={index} className="h-9 w-full" />
            ))}
          </div>
        )}
      </aside>
      <div inert={isOpen} className="flex min-w-0 flex-1 flex-col">
        <Topbar
          roleLabel={user === undefined ? undefined : ROLE_LABEL[user.role]}
          pageTitle={activeItem?.label}
          isMenuOpen={isOpen}
          menuButtonRef={buttonRef}
          onMenuOpen={open}
        />
        <main className="flex-1 px-4 py-6 md:px-10 md:py-8">
          <div className="mx-auto w-full max-w-[1112px]">
            {user === undefined ? (
              <div role="status">
                <span className="sr-only">Carregando</span>
                <Skeleton className="h-96 w-full" />
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
      {isOpen ? (
        <button
          type="button"
          tabIndex={-1}
          onClick={close}
          aria-label="Fechar menu"
          className="fixed inset-0 z-40 cursor-pointer bg-background/70 md:hidden"
        />
      ) : null}
    </div>
  );
}
