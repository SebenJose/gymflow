'use client';

import { useSessionStore } from '@/stores/session-store';

// Id do admin logado, para marcar a própria linha na lista. Isolado aqui para a adaptação
// quando a forma da sessão mudar: só este hook conhece o store.
export function useCurrentUserId(): string | undefined {
  return useSessionStore((state) => state.user?.id);
}
