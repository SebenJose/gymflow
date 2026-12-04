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

// Desktop: dados, vagas e ação numa linha. Celular (7m): dados e ação em cima, a barra de vagas
// embaixo, por isso a barra vem por último na ordem visual só no celular.
export function ClassCard({ gymClass, booking }: ClassCardProps): ReactElement {
  return (
    <article
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border bg-surface p-4 md:flex-nowrap md:gap-6 md:px-5',
        booking.status === 'booked' ? 'border-primary' : 'border-border',
      )}
    >
      <ClassCardInfo gymClass={gymClass} status={booking.status} />
      <CapacityMeter gymClass={gymClass} />
      <ClassCardAction gymClassName={gymClass.name} booking={booking} />
    </article>
  );
}
