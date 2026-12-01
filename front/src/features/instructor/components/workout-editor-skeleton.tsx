import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export function WorkoutEditorSkeleton(): ReactElement {
  return (
    <div role="status" aria-label="Carregando ficha" className="flex flex-col gap-6">
      <Skeleton className="h-10 w-72 rounded-lg" />
      <Skeleton className="h-[160px] rounded-2xl" />
      <Skeleton className="h-[320px] rounded-2xl" />
    </div>
  );
}
