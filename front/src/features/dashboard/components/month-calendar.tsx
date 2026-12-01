import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { MonthCell, MonthGrid } from '../utils/month-grid';

type MonthCalendarProps = {
  grid: MonthGrid;
};

// Segunda-feira primeiro, como a grade montada em utils/month-grid.
const WEEKDAY_LABELS: readonly string[] = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

const CELL_BASE_CLASSES =
  'flex aspect-square items-center justify-center rounded-md text-xs tabular-nums md:aspect-auto md:h-7';

function cellClasses(cell: MonthCell): string {
  if (cell.isTrained)
    return cn(CELL_BASE_CLASSES, 'bg-primary font-semibold text-primary-foreground');
  if (cell.isFuture) return cn(CELL_BASE_CLASSES, 'border border-dashed border-border text-muted');
  return cn(
    CELL_BASE_CLASSES,
    'bg-surface-2 text-muted',
    cell.isToday && 'border border-border-strong',
  );
}

function describeCell(cell: MonthCell): string {
  if (cell.isFuture) return `Dia ${cell.day}, ainda não chegou`;
  return `Dia ${cell.day}, ${cell.isTrained ? 'treinou' : 'não treinou'}`;
}

export function MonthCalendar({ grid }: MonthCalendarProps): ReactElement {
  return (
    <div className="flex flex-col gap-3">
      <div aria-hidden="true" className="grid grid-cols-7 gap-1.5 text-center text-xs text-muted">
        {WEEKDAY_LABELS.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>
      <ol aria-label={`Dias de ${grid.monthName}`} className="grid grid-cols-7 gap-1.5">
        {grid.cells.map((cell, index) =>
          cell === null ? (
            <li key={`blank-${index}`} aria-hidden="true" />
          ) : (
            <li key={cell.isoDate}>
              <time dateTime={cell.isoDate} className={cellClasses(cell)}>
                <span aria-hidden="true">{cell.day}</span>
                <span className="sr-only">{describeCell(cell)}</span>
              </time>
            </li>
          ),
        )}
      </ol>
    </div>
  );
}
