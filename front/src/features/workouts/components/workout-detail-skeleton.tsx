import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export function WorkoutDetailSkeleton(): ReactElement {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Carregando ficha</span>
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
}
