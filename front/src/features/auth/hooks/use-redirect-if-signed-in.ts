import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useSessionValidation } from '@/lib/use-session-validation';
import { ROLE_HOME } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';

// Quem já tem sessão não deve ver telas de entrada/cadastro. Retorna true enquanto o formulário
// não deve aparecer: enquanto o servidor não confirmou a sessão (o cookie não é visível ao JS)
// e durante o redirecionamento. Assim o formulário não pisca nem recebe envio antes do JS, o que
// faria um GET nativo com a senha na URL.
export function useRedirectIfSignedIn(): boolean {
  const router = useRouter();
  const validation = useSessionValidation();
  const status = useSessionStore((state) => state.status);
  const user = useSessionStore((state) => state.user);
  const destination = status === 'signed-in' && user ? ROLE_HOME[user.role] : undefined;

  useEffect(() => {
    if (destination) router.replace(destination);
  }, [destination, router]);

  return validation.isChecking || destination !== undefined;
}
