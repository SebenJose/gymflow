import Link from 'next/link';
import type { ReactElement } from 'react';

type AuthFooterLinkProps = {
  prompt: string;
  href: string;
  label: string;
};

// Linha de rodapé dos cartões de autenticação: "Já tem conta? Entrar".
export function AuthFooterLink({ prompt, href, label }: AuthFooterLinkProps): ReactElement {
  return (
    <p className="text-center text-[15px] text-muted">
      {prompt}{' '}
      <Link href={href} className="font-semibold text-primary hover:underline">
        {label}
      </Link>
    </p>
  );
}
