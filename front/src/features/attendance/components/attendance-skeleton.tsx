import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export function AttendanceSkeleton(): ReactElement {
  return (
    <div role="status" aria-label="Carregando histórico" className="flex flex-col gap-6">
      <Skeleton className="h-[132px] rounded-2xl" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Skeleton className="h-[420px] rounded-2xl" />
        <Skeleton className="h-[420px] rounded-2xl" />
      </div>
    </div>
  );
}
