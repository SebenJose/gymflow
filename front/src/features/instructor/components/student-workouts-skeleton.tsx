import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_ITEMS = 3;

export function StudentWorkoutsSkeleton(): ReactElement {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Carregando fichas</span>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9 w-2/3 max-w-[360px]" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <Skeleton className="h-24 w-full rounded-2xl" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: SKELETON_ITEMS }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5"
          >
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
