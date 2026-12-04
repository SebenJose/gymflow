import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { classesByDay, type WeekGrid } from '../lib/week-grid';
import type { GymClass } from '../schemas/class-schema';
import { toLocalTimeInput } from '../utils/class-datetime';
import { StaffClassCard } from './staff-class-card';

type StaffDayListProps = {
  grid: WeekGrid;
  highlightedClassId: string | undefined;
  onSelect: (gymClass: GymClass) => void;
};

// No celular a grade não cabe sem rolagem horizontal: as aulas aparecem agrupadas por dia.
export function StaffDayList({
  grid,
  highlightedClassId,
  onSelect,
}: StaffDayListProps): ReactElement {
  return (
    <div className="flex flex-col gap-6 lg:hidden">
      {classesByDay(grid).map(({ day, classes }) => (
        <section key={day.date} aria-label={day.label} className="flex flex-col gap-2">
          <h2 className={cn('text-sm font-semibold', day.isToday ? 'text-primary' : 'text-muted')}>
            {day.isToday ? `${day.label} · Hoje` : day.label}
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {classes.map((gymClass) => (
              // Na lista o cartão comum ganha a borda da grade; o destacado já tem a dele.
              <div
                key={gymClass.id}
                className={cn(
                  'rounded-xl border',
                  gymClass.id === highlightedClassId ? 'border-transparent' : 'border-border',
                )}
              >
                <StaffClassCard
                  gymClass={gymClass}
                  isHighlighted={gymClass.id === highlightedClassId}
                  onSelect={onSelect}
                  timeLabel={toLocalTimeInput(gymClass.startsAt)}
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
