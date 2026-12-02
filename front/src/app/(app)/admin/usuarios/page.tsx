import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { UsersScreen } from '@/features/users';

export const metadata: Metadata = {
  title: 'Usuários',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function AdminUsersPage(): ReactElement {
  return <UsersScreen />;
}
