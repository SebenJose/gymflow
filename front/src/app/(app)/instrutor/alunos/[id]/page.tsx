import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { StudentWorkoutsView } from '@/features/instructor';

export const metadata: Metadata = {
  title: 'Fichas do aluno',
};

// key={id}: trocar de aluno remonta a tela e recarrega os dados.
export default async function StudentWorkoutsPage({
  params,
}: PageProps<'/instrutor/alunos/[id]'>): Promise<ReactElement> {
  const { id } = await params;
  return <StudentWorkoutsView key={id} studentId={id} />;
}
