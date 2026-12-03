import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { InvalidResetLink, ResetPasswordForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Criar nova senha',
};

type RedefinirSenhaPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// O link do e-mail traz ?token=…; a API valida o token (formato, validade e uso único) no envio.
export default async function RedefinirSenhaPage({
  searchParams,
}: RedefinirSenhaPageProps): Promise<ReactElement> {
  const { token } = await searchParams;
  if (typeof token !== 'string' || token.length === 0) return <InvalidResetLink />;
  return <ResetPasswordForm token={token} />;
}
