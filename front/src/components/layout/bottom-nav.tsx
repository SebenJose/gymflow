import Link from 'next/link';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { NavItem } from './nav-config';

type BottomNavProps = {
  items: readonly NavItem[];
  activeHref: string | undefined;
};

// Barra de abas do mobile. O safe-area do iPhone entra no padding inferior; sem ele, 12 px.
export function BottomNav({ items, activeHref }: BottomNavProps): ReactElement {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-border bg-background px-3 pt-2.5 pb-[max(env(safe-area-inset-bottom),12px)] md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.href === activeHref;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex w-16 flex-col items-center gap-1 text-[11px] font-medium',
              isActive ? 'text-primary' : 'text-muted',
            )}
          >
            <Icon aria-hidden className="size-[22px]" />
            {item.tabLabel ?? item.label}
          </Link>
        );
      })}
    </nav>
  );
}
