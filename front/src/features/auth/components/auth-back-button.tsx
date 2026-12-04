import { ChevronLeft } from 'lucide-react';
import type { ReactElement } from 'react';
import { LinkButton } from '@/components/ui/link-button';

const LANDING_PATH = '/';

// As telas de autenticação não têm o shell do app; sem este botão, quem chega pela landing só sai
// pelo botão do navegador. Vai sempre para a landing em vez de voltar no histórico: depois do
// logout ou do redirecionamento do guard, a entrada anterior é uma página privada, que mandaria
// de volta para o login.
export function AuthBackButton(): ReactElement {
  return (
    <LinkButton
      href={LANDING_PATH}
      variant="ghost"
      className="absolute top-6 left-4 md:left-[120px]"
    >
      <ChevronLeft aria-hidden="true" className="size-4" />
      Voltar
    </LinkButton>
  );
}
