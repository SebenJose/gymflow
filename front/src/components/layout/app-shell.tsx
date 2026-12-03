'use client';

import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { NotificationBell } from '@/features/notifications';
import { GlobalSearch } from '@/features/search';
import { cn } from '@/lib/cn';
import { ROLE_CRUMB_LABEL } from '@/lib/roles';
import { BottomNav } from './bottom-nav';
import { MobileHeader } from './mobile-header';
import { ShellMain } from './shell-main';
import { findActiveNavItem, getAllowedRoles, NAV_ITEMS } from './nav-config';
import { Sidebar } from './sidebar';
import { SidebarSkeleton } from './sidebar-skeleton';
import { Topbar } from './topbar';
import { useIsDesktop } from './use-is-desktop';
import { useShellTrail } from './use-shell-trail';
import { useMobileMenu, MOBILE_MENU_ID } from './use-mobile-menu';
import { useSessionGuard } from './use-session-guard';

type AppShellProps = {
  children: ReactNode;
};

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
  const isDesktop = useIsDesktop();

  const user = guard.status === 'authorized' ? guard.user : undefined;
  const navItems = user === undefined ? undefined : NAV_ITEMS[user.role];
  const bell = user === undefined ? null : <NotificationBell />;
  const activeItem = navItems === undefined ? undefined : findActiveNavItem(navItems, pathname);
  const trail = useShellTrail(activeItem);
  const bottomItems = navItems?.filter((item) => item.inBottomBar === true) ?? [];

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
          <SidebarSkeleton />
        )}
      </aside>
      <div inert={isOpen} className="flex min-w-0 flex-1 flex-col">
        <MobileHeader
          title={trail.at(-1)?.label}
          isMenuOpen={isOpen}
          menuButtonRef={buttonRef}
          onMenuOpen={open}
          notifications={isDesktop ? null : bell}
        />
        <Topbar
          crumbLabel={user === undefined ? undefined : ROLE_CRUMB_LABEL[user.role]}
          trail={trail}
          notifications={isDesktop ? bell : null}
          search={
            user === undefined || navItems === undefined ? null : (
              <GlobalSearch role={user.role} pages={navItems} />
            )
          }
        />
        <ShellMain isReady={user !== undefined} hasBottomNav={bottomItems.length > 0}>
          {children}
        </ShellMain>
      </div>
      {bottomItems.length > 0 ? (
        <BottomNav items={bottomItems} activeHref={activeItem?.href} />
      ) : null}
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
