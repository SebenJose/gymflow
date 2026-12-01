import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_ROWS = 5;

export function StudentsSkeleton(): ReactElement {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Carregando alunos</span>
      <Skeleton className="h-10 w-full sm:max-w-[360px]" />
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 md:p-6">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className="flex items-center gap-3">
            <Skeleton className="size-9 shrink-0 rounded-full sm:size-10" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
