import type { ReactElement } from 'react';
import { getReservationStatus, type DaySchedule } from '../lib/schedule';
import { formatDayTitle } from '../lib/week';
import { ClassCard } from './class-card';

type ClassListProps = {
  days: readonly DaySchedule[];
  bookedClassIds: ReadonlySet<string>;
  isPending: (classId: string) => boolean;
  onReserve: (classId: string) => Promise<void>;
  onCancel: (classId: string) => Promise<void>;
};

export function ClassList({
  days,
  bookedClassIds,
  isPending,
  onReserve,
  onCancel,
}: ClassListProps): ReactElement {
  const now = new Date();

  return (
    <div className="flex flex-col gap-8">
      {days.map(({ day, classes }) => (
        <section key={day} aria-labelledby={`day-${day}`} className="flex flex-col gap-3">
          <h2 id={`day-${day}`} className="text-sm font-semibold text-muted">
            {formatDayTitle(day)}
          </h2>
          <ul className="flex flex-col gap-3">
            {classes.map((gymClass) => (
              <li key={gymClass.id}>
                <ClassCard
                  gymClass={gymClass}
                  status={getReservationStatus(gymClass, bookedClassIds.has(gymClass.id), now)}
                  isPending={isPending(gymClass.id)}
                  onReserve={() => onReserve(gymClass.id)}
                  onCancel={() => onCancel(gymClass.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
