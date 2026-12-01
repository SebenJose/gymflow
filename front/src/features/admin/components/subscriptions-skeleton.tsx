import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const ROW_COUNT = 5;

export function SubscriptionsSkeleton(): ReactElement {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4"
    >
      <span className="sr-only">Carregando matrículas</span>
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <Skeleton key={index} className="h-14 w-full" />
      ))}
    </div>
  );
}
