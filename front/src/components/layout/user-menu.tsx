'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ReactElement } from 'react';
import { initials } from '@/lib/format';
import { ROLE_LABEL } from '@/lib/roles';
import { useSessionStore, type SessionUser } from '@/stores/session-store';
import { LOGIN_PATH } from './nav-config';

type UserMenuProps = {
  user: SessionUser;
};

export function UserMenu({ user }: UserMenuProps): ReactElement {
  const router = useRouter();
  const clearSession = useSessionStore((state) => state.clear);

  function handleLogout(): void {
    clearSession();
    router.replace(LOGIN_PATH);
  }

  return (
    <div className="flex items-center gap-3 border-t border-border pt-4">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-foreground"
      >
        {initials(user.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
        <p className="truncate text-xs text-muted">{ROLE_LABEL[user.role]}</p>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        aria-label="Sair"
        title="Sair"
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
      >
        <LogOut aria-hidden className="size-4" />
      </button>
    </div>
  );
}
