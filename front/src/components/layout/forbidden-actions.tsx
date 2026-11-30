'use client';

import type { ReactElement } from 'react';
import { StatusActions } from '@/components/layout/status-actions';
import { useRoleHome } from '@/components/layout/use-role-home';

// O destino depende da sessão, por isso fica num client component isolado da página.
export function ForbiddenActions(): ReactElement {
  const homeHref = useRoleHome();

  return <StatusActions homeHref={homeHref} />;
}
