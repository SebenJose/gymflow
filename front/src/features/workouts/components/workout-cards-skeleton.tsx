import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_CARDS = 3;

export function WorkoutCardsSkeleton(): ReactElement {
  return (
    <div role="status" className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <span className="sr-only">Carregando fichas</span>
      {Array.from({ length: SKELETON_CARDS }, (_, index) => (
        <Skeleton key={index} className="h-32 w-full" />
      ))}
    </div>
  );
}
