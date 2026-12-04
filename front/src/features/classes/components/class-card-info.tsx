import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatTime } from '@/lib/format';
import { formatInstructorAndRoom } from '../lib/class-place';
import type { ReservationStatus } from '../lib/schedule';
import type { GymClass } from '../schemas/class-schema';

type ClassCardInfoProps = {
  gymClass: GymClass;
  status: ReservationStatus;
};

// No celular ficam só o início, o primeiro nome do instrutor e a sala (7m); o selo "Lotada" vai
// para o lugar do botão e "Reservada" fica só na borda do cartão.
export function ClassCardInfo({ gymClass, status }: ClassCardInfoProps): ReactElement {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-4 md:gap-5">
      <div className="flex shrink-0 flex-col gap-0.5 font-mono md:w-[72px]">
        <time dateTime={gymClass.startsAt} className="text-[17px] font-semibold text-foreground">
          {formatTime(gymClass.startsAt)}
        </time>
        <time dateTime={gymClass.endsAt} className="hidden text-[13px] text-muted md:block">
          {formatTime(gymClass.endsAt)}
        </time>
      </div>
      <div aria-hidden="true" className="hidden h-10 w-px shrink-0 bg-border md:block" />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-foreground">{gymClass.name}</h3>
          <span className="hidden md:inline-flex">
            {status === 'booked' ? (
              <Badge tone="primary" dot>
                Reservada
              </Badge>
            ) : null}
            {status === 'full' ? (
              <Badge tone="danger" dot>
                Lotada
              </Badge>
            ) : null}
          </span>
        </div>
        <p className="truncate text-sm text-muted">
          <span className="md:hidden">{formatInstructorAndRoom(gymClass, true)}</span>
          <span className="hidden md:inline">{formatInstructorAndRoom(gymClass, false)}</span>
        </p>
      </div>
    </div>
  );
}
