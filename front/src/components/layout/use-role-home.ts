import { ROLE_HOME } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';

const FALLBACK_HOME = '/';

// Sem sessão (ou papel desconhecido) cai na raiz, que decide o próximo passo.
export function useRoleHome(): string {
  const role = useSessionStore((state) => state.user?.role);

  return role ? ROLE_HOME[role] : FALLBACK_HOME;
}
