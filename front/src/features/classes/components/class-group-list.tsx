import { useId, type ReactElement } from 'react';
import type { ClassGroup } from '../lib/agenda-groups';
import type { GymClass } from '../schemas/class-schema';
import { ClassCard } from './class-card';
import type { ClassCardBooking } from './class-card-action';

type ClassGroupListProps = {
  groups: readonly ClassGroup[];
  toBooking: (gymClass: GymClass) => ClassCardBooking;
};

// Grupos com título ("Manhã", ou o dia em Minhas reservas) e os cartões de cada um.
export function ClassGroupList({ groups, toBooking }: ClassGroupListProps): ReactElement {
  const idPrefix = useId();
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const titleId = `${idPrefix}-${group.key}`;
        return (
          <section key={group.key} aria-labelledby={titleId} className="flex flex-col gap-3">
            <h2 id={titleId} className="text-[13px] font-semibold text-muted">
              {group.title}
            </h2>
            <ul className="flex flex-col gap-3">
              {group.classes.map((gymClass) => (
                <li key={gymClass.id}>
                  <ClassCard gymClass={gymClass} booking={toBooking(gymClass)} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
