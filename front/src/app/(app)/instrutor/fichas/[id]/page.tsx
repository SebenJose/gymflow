import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { WorkoutEditView } from '@/features/instructor';

export const metadata: Metadata = {
  title: 'Editar ficha',
};

// key={id}: trocar de ficha remonta o formulário com os dados da nova ficha.
export default async function EditWorkoutPage({
  params,
}: PageProps<'/instrutor/fichas/[id]'>): Promise<ReactElement> {
  const { id } = await params;
  return <WorkoutEditView key={id} workoutId={id} />;
}
