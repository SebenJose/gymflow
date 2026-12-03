import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ROLE_HOME, type UserRole } from '@/lib/roles';
import { toast } from '@/stores/toast-store';
import { useSessionStore, type SessionStatus, type SessionUser } from '@/stores/session-store';
import { LOGIN_PATH } from './nav-config';

export type SessionGuardResult =
  { status: 'checking' } | { status: 'authorized'; user: SessionUser };

type AccessDecision = 'checking' | 'login' | 'forbidden' | 'granted';

export const FORBIDDEN_MESSAGE = 'Você não tem acesso a essa página';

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
 * Papel sem acesso volta ao início do próprio papel, com um aviso só (Strict Mode roda o effect 2x).
 */
export function useSessionGuard(allowedRoles: readonly UserRole[]): SessionGuardResult {
  const router = useRouter();
  const status = useSessionStore((state) => state.status);
  const user = useSessionStore((state) => state.user);
  const role = user?.role;
  const hasWarnedRef = useRef(false);

  const decision = getAccessDecision(status, user, allowedRoles);

  useEffect(() => {
    if (decision !== 'forbidden') hasWarnedRef.current = false;
    if (decision === 'login') router.replace(LOGIN_PATH);
    if (decision !== 'forbidden' || role === undefined) return;
    if (!hasWarnedRef.current) {
      hasWarnedRef.current = true;
      toast.error(FORBIDDEN_MESSAGE);
    }
    router.replace(ROLE_HOME[role]);
  }, [decision, role, router]);

  if (decision === 'granted' && user !== null) return { status: 'authorized', user };
  return { status: 'checking' };
}
