import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const ROW_COUNT = 4;
// Segunda a sábado (domingo só aparece na grade quando há aula). Igual ao 6 de `lg:grid-cols-[4rem_repeat(6,1fr)]`: o Tailwind só gera classes escritas por
// inteiro, então o número não pode vir da constante.
const DAY_COUNT = 6;

// Esqueleto só enquanto a semana não chegou: em recargas a grade antiga continua na tela.
export function StaffWeekSkeleton(): ReactElement {
  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4"
    >
      <span className="sr-only">Carregando aulas</span>
      {Array.from({ length: ROW_COUNT }, (_, row) => (
        <div key={row} className="grid grid-cols-1 gap-3 lg:grid-cols-[4rem_repeat(6,1fr)]">
          <Skeleton className="hidden h-4 w-12 lg:block" />
          {Array.from({ length: DAY_COUNT }, (_, day) => (
            <Skeleton
              key={day}
              className={day === 0 ? 'h-24 rounded-xl' : 'hidden h-24 rounded-xl lg:block'}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
