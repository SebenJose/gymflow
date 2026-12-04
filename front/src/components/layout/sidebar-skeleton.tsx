import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_NAV_ROWS = 6;

// Sidebar enquanto a sessão carrega: logo e linhas do menu.
export function SidebarSkeleton(): ReactElement {
  return (
    <div className="flex flex-col gap-2 p-4">
      <Skeleton className="mb-4 h-7 w-32" />
      {Array.from({ length: SKELETON_NAV_ROWS }, (_, index) => (
        <Skeleton key={index} className="h-9 w-full" />
      ))}
    </div>
  );
}
