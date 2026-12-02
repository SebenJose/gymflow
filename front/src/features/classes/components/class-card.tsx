import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { GymClass } from '../schemas/class-schema';
import { CapacityMeter } from './capacity-meter';
import { ClassCardAction, type ClassCardBooking } from './class-card-action';
import { ClassCardInfo } from './class-card-info';

type ClassCardProps = {
  gymClass: GymClass;
  booking: ClassCardBooking;
};

export function ClassCard({ gymClass, booking }: ClassCardProps): ReactElement {
  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-2xl border bg-surface p-4 md:flex-row md:items-center md:gap-6 md:px-5 md:py-4',
        booking.status === 'booked' ? 'border-primary' : 'border-border',
      )}
    >
      <ClassCardInfo gymClass={gymClass} status={booking.status} />
      <CapacityMeter gymClass={gymClass} />
      <ClassCardAction gymClassName={gymClass.name} booking={booking} />
    </article>
  );
}
