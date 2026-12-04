import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatTime } from '@/lib/format';
import { NO_INSTRUCTOR_TEXT } from '../lib/class-place';
import type { GymClass } from '../schemas/class-schema';
import type { ReservationStatus } from '../lib/schedule';

type ClassCardInfoProps = {
  gymClass: GymClass;
  status: ReservationStatus;
};

export function ClassCardInfo({ gymClass, status }: ClassCardInfoProps): ReactElement {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-5">
      <div className="flex w-[72px] shrink-0 flex-col gap-0.5 font-mono">
        <time dateTime={gymClass.startsAt} className="text-[17px] font-semibold text-foreground">
          {formatTime(gymClass.startsAt)}
        </time>
        <time dateTime={gymClass.endsAt} className="text-[13px] text-muted">
          {formatTime(gymClass.endsAt)}
        </time>
      </div>
      <div aria-hidden="true" className="h-10 w-px shrink-0 bg-border" />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-foreground">{gymClass.name}</h3>
          {status === 'booked' ? (
            <Badge tone="success" dot>
              Reservada
            </Badge>
          ) : null}
          {status === 'full' ? (
            <Badge tone="danger" dot>
              Lotada
            </Badge>
          ) : null}
        </div>
        <p className="text-sm text-muted">{gymClass.instructor?.name ?? NO_INSTRUCTOR_TEXT}</p>
      </div>
    </div>
  );
}
