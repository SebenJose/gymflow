import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ROLE_HOME } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';

// Quem já tem sessão não deve ver telas de entrada/cadastro. Retorna true enquanto o formulário
// não deve aparecer: antes da hidratação (a sessão salva ainda não foi lida, então não dá para
// saber se há redirecionamento) e durante o redirecionamento. Assim o formulário não pisca
// nem recebe envio antes do JS, o que faria um GET nativo com a senha na URL.
export function useRedirectIfSignedIn(): boolean {
  const router = useRouter();
  const hydrated = useSessionStore((state) => state.hydrated);
  const user = useSessionStore((state) => state.user);
  const destination = hydrated && user ? ROLE_HOME[user.role] : undefined;

  useEffect(() => {
    if (destination) router.replace(destination);
  }, [destination, router]);

  return !hydrated || destination !== undefined;
}
