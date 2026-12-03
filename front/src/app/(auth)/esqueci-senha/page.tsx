import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { ForgotPasswordForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Recuperar senha',
};

export default function EsqueciSenhaPage(): ReactElement {
  return <ForgotPasswordForm />;
}
