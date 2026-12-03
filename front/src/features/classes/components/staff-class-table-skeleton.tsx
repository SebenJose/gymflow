import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const ROW_COUNT = 4;

// Esqueleto só enquanto não há dados: a lista não pisca em recargas.
export function StaffClassTableSkeleton(): ReactElement {
  return (
    <div
      role="status"
      aria-label="Carregando aulas"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-6"
    >
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <div key={index} className="flex items-center justify-between gap-4">
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-40 max-w-full" />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
          <Skeleton className="hidden h-4 w-24 lg:block" />
          <Skeleton className="h-6 w-16" />
        </div>
      ))}
    </div>
  );
}
