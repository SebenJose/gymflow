import { useSessionValidation } from '@/lib/use-session-validation';
import { ROLE_HOME } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';

// Só devolve o destino depois que o servidor confirma a sessão (o cookie não é visível ao JS).
// Antes disso o visitante vê os CTAs de cadastro e não um atalho que pode não existir.
export function useLandingAppHref(): string | undefined {
  // Dispara a checagem de sessão (GET /users/me) nesta página pública.
  useSessionValidation();
  const status = useSessionStore((state) => state.status);
  const role = useSessionStore((state) => state.user?.role);

  if (status !== 'signed-in' || role === undefined) return undefined;
  return ROLE_HOME[role];
}
