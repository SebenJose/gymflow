import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_CARDS = 3;

// Mesma grade de PlanGrid: a tela não muda de forma quando os planos chegam.
export function PlanGridSkeleton(): ReactElement {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" role="status">
      <span className="sr-only">Carregando planos</span>
      {Array.from({ length: SKELETON_CARDS }, (_, index) => (
        <Skeleton key={index} className="h-64 w-full rounded-2xl" />
      ))}
    </div>
  );
}
