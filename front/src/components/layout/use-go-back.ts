import { useRouter } from 'next/navigation';
import { hasInternalHistory } from './navigation-history';
import { useRoleHome } from './use-role-home';

/**
 * Volta à página anterior do app. Sem histórico interno (página aberta direto pela URL)
 * vai ao início do papel, para o botão de voltar nunca sair do app por acidente.
 */
export function useGoBack(): () => void {
  const router = useRouter();
  const homeHref = useRoleHome();

  return (): void => {
    if (hasInternalHistory()) {
      router.back();
    } else {
      router.push(homeHref);
    }
  };
}
