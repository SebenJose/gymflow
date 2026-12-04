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
      <div className="rounded-2xl border border-border bg-surface">
        <div className="px-4 py-4 sm:px-6">
          <Skeleton className="h-5 w-32" />
        </div>
        {Array.from({ length: SKELETON_ITEMS }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-t border-border px-4 py-4 sm:px-6"
          >
            <Skeleton className="size-11 shrink-0 rounded-xl" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
