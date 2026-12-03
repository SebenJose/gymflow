import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { WeekGrid } from '../lib/week-grid';
import type { GymClass } from '../schemas/class-schema';
import { StaffClassCard } from './staff-class-card';

type StaffWeekGridProps = {
  grid: WeekGrid;
  highlightedClassId: string | undefined;
  onSelect: (gymClass: GymClass) => void;
};

const CELL_CLASSES = 'border-t border-l border-border p-1.5 align-top';

// Grade horário × dia (telas largas). Cada célula empilha as aulas que começam naquele horário.
export function StaffWeekGrid({
  grid,
  highlightedClassId,
  onSelect,
}: StaffWeekGridProps): ReactElement {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block">
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">Grade semanal das aulas coletivas</caption>
        <colgroup>
          <col className="w-20" />
        </colgroup>
        <thead className="bg-section">
          <tr>
            <th scope="col">
              <span className="sr-only">Horário</span>
            </th>
            {grid.days.map((day) => (
              <th
                key={day.date}
                scope="col"
                aria-current={day.isToday ? 'date' : undefined}
                className={cn(
                  'border-l border-border px-3 py-3 text-left text-sm font-semibold',
                  day.isToday ? 'text-primary' : 'text-muted',
                )}
              >
                {day.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.rows.map((row) => (
            <tr key={row.time}>
              <th
                scope="row"
                className="border-t border-border px-3 py-3 text-left align-top font-mono text-sm font-normal text-muted tabular-nums"
              >
                {row.time}
              </th>
              {row.cells.map((classes, index) => (
                <td key={grid.days[index]?.date ?? index} className={CELL_CLASSES}>
                  <div className="flex flex-col gap-1.5">
                    {classes.map((gymClass) => (
                      <StaffClassCard
                        key={gymClass.id}
                        gymClass={gymClass}
                        isHighlighted={gymClass.id === highlightedClassId}
                        onSelect={onSelect}
                      />
                    ))}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
