import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { UserRole } from '@/lib/roles';
import { useSessionStore, type SessionStatus, type SessionUser } from '@/stores/session-store';
import { FORBIDDEN_PATH, LOGIN_PATH } from './nav-config';

export type SessionGuardResult =
  { status: 'checking' } | { status: 'authorized'; user: SessionUser };

type AccessDecision = 'checking' | 'login' | 'forbidden' | 'granted';

// Enquanto o servidor não confirmou a sessão, nada protegido aparece. Sem sessão, vai ao login.
function getAccessDecision(
  status: SessionStatus,
  user: SessionUser | null,
  allowedRoles: readonly UserRole[],
): AccessDecision {
  if (status === 'unknown') return 'checking';
  if (status === 'signed-out' || user === null) return 'login';
  return allowedRoles.includes(user.role) ? 'granted' : 'forbidden';
}

/**
 * Decide se a rota protegida pode renderizar. Enquanto a decisão não é "granted"
 * o conteúdo fica fora da árvore, então nada protegido aparece antes do redirecionamento.
 */
export function useSessionGuard(allowedRoles: readonly UserRole[]): SessionGuardResult {
  const router = useRouter();
  const status = useSessionStore((state) => state.status);
  const user = useSessionStore((state) => state.user);

  const decision = getAccessDecision(status, user, allowedRoles);

  useEffect(() => {
    if (decision === 'login') router.replace(LOGIN_PATH);
    if (decision === 'forbidden') router.replace(FORBIDDEN_PATH);
  }, [decision, router]);

  if (decision === 'granted' && user !== null) return { status: 'authorized', user };
  return { status: 'checking' };
}
