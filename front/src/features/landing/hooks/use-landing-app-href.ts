import { ROLE_HOME } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';

// Só devolve o destino depois da hidratação: antes disso a sessão salva ainda não foi lida,
// então o visitante vê os CTAs de cadastro e não um atalho que pode não existir.
export function useLandingAppHref(): string | undefined {
  const hydrated = useSessionStore((state) => state.hydrated);
  const role = useSessionStore((state) => state.user?.role);

  if (!hydrated || role === undefined) return undefined;
  return ROLE_HOME[role];
}
