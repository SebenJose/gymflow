import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_CARDS = 4;

export function ClassListSkeleton(): ReactElement {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">Carregando aulas</span>
      {Array.from({ length: SKELETON_CARDS }, (_, index) => (
        <Skeleton key={index} className="h-24 w-full rounded-2xl" />
      ))}
    </div>
  );
}
