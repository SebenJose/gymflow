'use client';

import type { ReactElement, ReactNode } from 'react';
import { ErrorState } from '@/components/ui/error-state';
import { AppShell } from './app-shell';
import { useSessionValidation } from '@/lib/use-session-validation';

type SessionGateProps = {
  children: ReactNode;
};

const SESSION_ERROR_MESSAGE = 'Não foi possível verificar sua sessão';

// Com a validação falha o shell não aparece: a tela mostra o erro com "Tentar de novo".
export function SessionGate({ children }: SessionGateProps): ReactElement {
  const validation = useSessionValidation();

  if (validation.hasFailed) {
    return (
      <div className="flex min-h-dvh flex-col bg-background">
        <ErrorState message={SESSION_ERROR_MESSAGE} onRetry={validation.retry} />
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
