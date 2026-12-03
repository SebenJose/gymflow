'use client';

import type { ReactElement } from 'react';
import { useMySubscriptions } from '@/features/plans';
import { ROLE_LABEL } from '@/lib/roles';
import type { SessionUser } from '@/stores/session-store';
import { UserMenu } from './user-menu';

type StudentUserMenuProps = {
  user: SessionUser;
};

// Protótipo: "Aluna · Performance" — papel e plano da matrícula aberta. Sem matrícula, só o papel.
export function StudentUserMenu({ user }: StudentUserMenuProps): ReactElement {
  const { openSubscription } = useMySubscriptions();
  const roleLabel = ROLE_LABEL[user.role];
  const subtitle =
    openSubscription === undefined ? roleLabel : `${roleLabel} · ${openSubscription.plan.name}`;
  return <UserMenu user={user} subtitle={subtitle} />;
}
