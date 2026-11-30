import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { WorkoutSessionView } from '@/features/workouts';

export const metadata: Metadata = {
  title: 'Ficha de treino',
};

// key={id}: trocar de ficha remonta a tela e recarrega os dados.
export default async function WorkoutPage({
  params,
}: PageProps<'/treinos/[id]'>): Promise<ReactElement> {
  const { id } = await params;
  return <WorkoutSessionView key={id} workoutId={id} />;
}
