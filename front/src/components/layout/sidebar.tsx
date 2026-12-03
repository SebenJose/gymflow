import { Dumbbell } from 'lucide-react';
import type { ReactElement } from 'react';
import type { SessionUser } from '@/stores/session-store';
import { SidebarItem } from './sidebar-item';
import type { NavItem } from './nav-config';
import { StudentUserMenu } from './student-user-menu';
import { UserMenu } from './user-menu';

type SidebarProps = {
  user: SessionUser;
  navItems: readonly NavItem[];
  activeHref: string | undefined;
  onNavigate: () => void;
};

export function Sidebar({ user, navItems, activeHref, onNavigate }: SidebarProps): ReactElement {
  return (
    <div className="flex h-full flex-col justify-between gap-8 px-4 pt-[18px] pb-6">
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-2.5 px-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary">
            <Dumbbell aria-hidden className="size-4 text-primary-foreground" />
          </span>
          <span className="text-[18px] font-semibold tracking-[-0.4px] text-foreground">
            gymflow
          </span>
        </div>
        <div className="flex flex-col gap-8">
          <p className="px-2 font-mono text-[11px] font-medium tracking-[1px] text-muted">MENU</p>
          <nav aria-label="Principal">
            <ul className="flex flex-col gap-0.5">
              {navItems.map((item) => (
                <SidebarItem
                  key={item.href}
                  item={item}
                  isActive={item.href === activeHref}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="w-full">
        {user.role === 'student' ? <StudentUserMenu user={user} /> : <UserMenu user={user} />}
      </div>
    </div>
  );
}
