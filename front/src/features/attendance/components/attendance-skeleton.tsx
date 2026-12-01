import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const STAT_CARD_COUNT = 6;

export function AttendanceSkeleton(): ReactElement {
  return (
    <div role="status" aria-label="Carregando histórico" className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: STAT_CARD_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-[88px] rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Skeleton className="h-[360px] rounded-2xl" />
        <Skeleton className="h-[360px] rounded-2xl" />
      </div>
    </div>
  );
}
