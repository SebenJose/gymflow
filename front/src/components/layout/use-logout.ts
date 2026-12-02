import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { logout } from '@/features/auth';
import { useSessionStore } from '@/stores/session-store';
import { LOGIN_PATH } from './nav-config';

// A API apaga o cookie. Se a chamada falhar, a sessão local é encerrada mesmo assim.
export function useLogout(): () => Promise<void> {
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);

  return useCallback(async (): Promise<void> => {
    try {
      await logout();
    } catch {
      // Sem resposta da API o cookie pode continuar válido até expirar; a aba sai mesmo assim.
    }
    signOut();
    router.replace(LOGIN_PATH);
  }, [router, signOut]);
}
