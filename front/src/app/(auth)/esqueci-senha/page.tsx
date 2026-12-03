import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { AuthShell, ForgotPasswordForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Recuperar senha',
};

export default function EsqueciSenhaPage(): ReactElement {
  return (
    <AuthShell screen="login">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
