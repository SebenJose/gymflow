import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { GymClass } from '../schemas/class-schema';

// Larguras literais para o Tailwind gerar as classes; índice = ocupação arredondada em 10%.
const FILL_WIDTH_CLASSES = [
  'w-0',
  'w-[10%]',
  'w-[20%]',
  'w-[30%]',
  'w-[40%]',
  'w-[50%]',
  'w-[60%]',
  'w-[70%]',
  'w-[80%]',
  'w-[90%]',
  'w-full',
];
const FILL_STEPS = FILL_WIDTH_CLASSES.length - 1;

type CapacityMeterProps = {
  gymClass: GymClass;
};

export function CapacityMeter({ gymClass }: CapacityMeterProps): ReactElement {
  const { availableSpots, bookedCount, capacity } = gymClass;
  const isFull = availableSpots <= 0;
  const spotsLabel = availableSpots === 1 ? '1 vaga livre' : `${availableSpots} vagas livres`;
  const occupancy = capacity === 0 ? 0 : bookedCount / capacity;
  const fillWidth = FILL_WIDTH_CLASSES[Math.round(occupancy * FILL_STEPS)] ?? 'w-0';

  return (
    <div className="order-last flex w-full flex-col gap-2 md:order-none md:w-[200px] md:shrink-0">
      {/* No celular (7m) só a barra aparece; o texto continua para o leitor de tela. */}
      <div className="sr-only items-center justify-between gap-3 text-sm md:not-sr-only md:flex">
        <span className={cn('font-medium', isFull ? 'text-danger' : 'text-foreground')}>
          {isFull ? 'Sem vagas' : spotsLabel}
        </span>
        <span className="text-muted">
          {bookedCount}/{capacity}
        </span>
      </div>
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className={cn('h-full rounded-full', isFull ? 'bg-danger' : 'bg-primary', fillWidth)}
        />
      </div>
    </div>
  );
}
