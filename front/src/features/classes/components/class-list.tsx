import type { ReactElement } from 'react';
import type { BookingActions } from '../hooks/use-book-class';
import type { WeekSchedule } from '../hooks/use-classes';
import { useNow } from '../hooks/use-now';
import { canCancelBooking, getReservationStatus } from '../lib/schedule';
import { formatDayTitle } from '../lib/week';
import type { GymClass } from '../schemas/class-schema';
import { ClassCard } from './class-card';
import type { ClassCardBooking } from './class-card-action';

type ClassListProps = {
  schedule: WeekSchedule;
  canReserve: boolean;
  reservation: BookingActions;
};

function toCardBooking(
  gymClass: GymClass,
  schedule: WeekSchedule,
  now: Date,
  canReserve: boolean,
  reservation: BookingActions,
): ClassCardBooking {
  return {
    status: getReservationStatus(gymClass, schedule.bookedClassIds.has(gymClass.id), now),
    isPending: reservation.isPending(gymClass.id),
    canReserve,
    canCancel: canCancelBooking(gymClass, now),
    onReserve: () => reservation.reserve(gymClass.id),
    onCancel: () => reservation.requestCancel(gymClass),
  };
}

export function ClassList({ schedule, canReserve, reservation }: ClassListProps): ReactElement {
  const now = useNow();

  return (
    <div className="flex flex-col gap-8">
      {schedule.days.map(({ day, classes }) => (
        <section key={day} aria-labelledby={`day-${day}`} className="flex flex-col gap-3">
          <h2 id={`day-${day}`} className="text-sm font-semibold text-muted">
            {formatDayTitle(day)}
          </h2>
          <ul className="flex flex-col gap-3">
            {classes.map((gymClass) => (
              <li key={gymClass.id}>
                <ClassCard
                  gymClass={gymClass}
                  booking={toCardBooking(gymClass, schedule, now, canReserve, reservation)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
