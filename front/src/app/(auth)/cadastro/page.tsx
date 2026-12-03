import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { RegisterForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Criar conta',
};

export default function RegisterPage(): ReactElement {
  return <RegisterForm />;
}
