import Link from 'next/link';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { NavItem } from './nav-config';

type SidebarItemProps = {
  item: NavItem;
  isActive: boolean;
  onNavigate: () => void;
};

export function SidebarItem({ item, isActive, onNavigate }: SidebarItemProps): ReactElement {
  const Icon = item.icon;

  return (
    <li>
      <Link
        href={item.href}
        aria-current={isActive ? 'page' : undefined}
        onClick={onNavigate}
        className={cn(
          'flex h-9 items-center gap-3 rounded-lg px-3 text-[13.5px] transition-colors',
          isActive
            ? 'bg-surface-2 font-semibold text-foreground'
            : 'font-medium text-muted hover:text-foreground',
        )}
      >
        <Icon aria-hidden className={cn('size-4 shrink-0', isActive && 'text-primary')} />
        {item.label}
      </Link>
    </li>
  );
}
