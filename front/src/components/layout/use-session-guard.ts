import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { UserRole } from '@/lib/roles';
import { useSessionStore, type SessionUser } from '@/stores/session-store';
import { FORBIDDEN_PATH, LOGIN_PATH } from './nav-config';

export type SessionGuardResult =
  { status: 'checking' } | { status: 'authorized'; user: SessionUser };

type AccessDecision = 'checking' | 'login' | 'forbidden' | 'granted';

// Antes da hidratação o store ainda não leu o localStorage: não dá para decidir nada.
// Sessão salva ainda não confirmada pelo servidor também espera (useSessionValidation a checa).
function getAccessDecision(
  hydrated: boolean,
  token: string | null,
  validatedToken: string | null,
  user: SessionUser | null,
  allowedRoles: readonly UserRole[],
): AccessDecision {
  if (!hydrated) return 'checking';
  if (token === null || user === null) return 'login';
  if (validatedToken !== token) return 'checking';
  return allowedRoles.includes(user.role) ? 'granted' : 'forbidden';
}

/**
 * Decide se a rota protegida pode renderizar. Enquanto a decisão não é "granted"
 * o conteúdo fica fora da árvore, então nada protegido aparece antes do redirecionamento.
 */
export function useSessionGuard(allowedRoles: readonly UserRole[]): SessionGuardResult {
  const router = useRouter();
  const hydrated = useSessionStore((state) => state.hydrated);
  const token = useSessionStore((state) => state.token);
  const validatedToken = useSessionStore((state) => state.validatedToken);
  const user = useSessionStore((state) => state.user);

  const decision = getAccessDecision(hydrated, token, validatedToken, user, allowedRoles);

  useEffect(() => {
    if (decision === 'login') router.replace(LOGIN_PATH);
    if (decision === 'forbidden') router.replace(FORBIDDEN_PATH);
  }, [decision, router]);

  if (decision === 'granted' && user !== null) return { status: 'authorized', user };
  return { status: 'checking' };
}
