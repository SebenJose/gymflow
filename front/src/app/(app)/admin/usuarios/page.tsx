import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { UsersScreen } from '@/features/users';

export const metadata: Metadata = {
  title: 'Usuários',
};

type AdminUsersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// "?novo=aluno" vem do botão "Novo aluno" da Visão geral: a tela abre com a criação de aluno.
const NEW_STUDENT_PARAM = 'novo';
const NEW_STUDENT_VALUE = 'aluno';

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps): Promise<ReactElement> {
  const params = await searchParams;
  const isNewStudent = params[NEW_STUDENT_PARAM] === NEW_STUDENT_VALUE;
  return <UsersScreen createRole={isNewStudent ? 'student' : undefined} />;
}
