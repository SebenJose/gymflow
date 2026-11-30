import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { MyWorkoutsView } from '@/features/workouts';

export const metadata: Metadata = {
  title: 'Meus treinos',
};

export default function MyWorkoutsPage(): ReactElement {
  return <MyWorkoutsView />;
}
