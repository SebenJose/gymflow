import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { WorkoutCreateView } from '@/features/instructor';

export const metadata: Metadata = {
  title: 'Nova ficha',
};

// key: trocar o aluno na URL remonta o formulário com o aluno novo.
export default async function NewWorkoutPage({
  searchParams,
}: PageProps<'/instrutor/fichas/nova'>): Promise<ReactElement> {
  const { alunoId } = await searchParams;
  // Vários valores (?alunoId=a&alunoId=b) não formam um id válido.
  const studentId = typeof alunoId === 'string' ? alunoId : undefined;
  return <WorkoutCreateView key={studentId ?? ''} studentId={studentId} />;
}
