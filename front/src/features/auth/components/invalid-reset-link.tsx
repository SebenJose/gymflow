import type { ReactElement } from 'react';
import { LinkButton } from '@/components/ui/link-button';
import { AuthHeading } from './auth-heading';

// Página aberta sem token na URL (link copiado pela metade, por exemplo).
export function InvalidResetLink(): ReactElement {
  return (
    <>
      <AuthHeading
        title="Link inválido"
        subtitle="Este link de redefinição está incompleto ou venceu. Peça um novo para continuar."
      />
      <LinkButton href="/esqueci-senha" variant="primary" className="h-12 w-full text-base">
        Pedir novo link
      </LinkButton>
    </>
  );
}
