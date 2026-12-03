import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { toLocalDayKey, type Booking } from '@/features/classes';
import { cn } from '@/lib/cn';
import { formatTime, formatWeekdayShort } from '@/lib/format';

const NO_INSTRUCTOR_TEXT = 'Sem instrutor definido';

type UpcomingClassItemProps = {
  booking: Booking;
  today: string;
};

export function UpcomingClassItem({ booking, today }: UpcomingClassItemProps): ReactElement {
  const { startsAt, name, instructor } = booking.class;
  const isToday = toLocalDayKey(startsAt) === today;

  return (
    <li>
      <Link
        href="/aulas"
        className="flex min-w-0 items-center gap-4 rounded-xl p-2 transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div
          className={cn(
            'flex w-14 shrink-0 flex-col items-center rounded-lg py-1.5',
            isToday ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground',
          )}
        >
          <span
            className={cn(
              'text-[11px] font-semibold uppercase',
              isToday ? 'text-primary-foreground' : 'text-muted',
            )}
          >
            {isToday ? 'Hoje' : formatWeekdayShort(startsAt)}
          </span>
          <time dateTime={startsAt} className="text-base font-semibold tabular-nums">
            {formatTime(startsAt)}
          </time>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-sm font-semibold text-foreground">{name}</span>
          <span className="truncate text-sm text-muted">
            {instructor?.name ?? NO_INSTRUCTOR_TEXT}
          </span>
        </div>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted" />
      </Link>
    </li>
  );
}
