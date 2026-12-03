'use client';

import { LogOut } from 'lucide-react';
import type { ReactElement } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { avatarImageUrl } from '@/lib/api-base-url';
import { ROLE_LABEL } from '@/lib/roles';
import type { SessionUser } from '@/stores/session-store';
import { LogoutDialog } from './logout-dialog';
import { useLogoutConfirmation } from './use-logout-confirmation';

type UserMenuProps = {
  user: SessionUser;
  // Linha abaixo do nome; sem ela, o papel ("Instrutor", "Administrador").
  subtitle?: string | undefined;
};

export function UserMenu({ user, subtitle }: UserMenuProps): ReactElement {
  const logout = useLogoutConfirmation();

  return (
    <div className="flex items-center gap-3 border-t border-border pt-4">
      <Avatar name={user.name} imageUrl={avatarImageUrl(user.avatarUrl)} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
        <p className="truncate text-xs text-muted">{subtitle ?? ROLE_LABEL[user.role]}</p>
      </div>
      <button
        type="button"
        onClick={logout.open}
        aria-label="Sair"
        title="Sair"
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
      >
        <LogOut aria-hidden className="size-4" />
      </button>
      <LogoutDialog
        isOpen={logout.isOpen}
        isLoggingOut={logout.isLoggingOut}
        onCancel={logout.close}
        onConfirm={logout.confirm}
      />
    </div>
  );
}
