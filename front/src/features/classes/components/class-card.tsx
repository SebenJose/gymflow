import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { GymClass } from '../schemas/class-schema';
import type { ReservationStatus } from '../lib/schedule';
import { CapacityMeter } from './capacity-meter';
import { ClassCardAction } from './class-card-action';
import { ClassCardInfo } from './class-card-info';

type ClassCardProps = {
  gymClass: GymClass;
  status: ReservationStatus;
  isPending: boolean;
  onReserve: () => Promise<void>;
  onCancel: () => Promise<void>;
};

export function ClassCard({
  gymClass,
  status,
  isPending,
  onReserve,
  onCancel,
}: ClassCardProps): ReactElement {
  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-2xl border bg-surface p-4 md:flex-row md:items-center md:gap-6 md:px-5 md:py-4',
        status === 'booked' ? 'border-primary' : 'border-border',
      )}
    >
      <ClassCardInfo gymClass={gymClass} status={status} />
      <CapacityMeter gymClass={gymClass} />
      <ClassCardAction
        status={status}
        isPending={isPending}
        onReserve={onReserve}
        onCancel={onCancel}
      />
    </article>
  );
}
