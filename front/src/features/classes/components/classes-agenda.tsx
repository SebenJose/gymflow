'use client';

import type { ReactElement } from 'react';
import { useAgendaData } from '../hooks/use-agenda-data';
import { useAgendaView } from '../hooks/use-agenda-view';
import { useBookClass } from '../hooks/use-book-class';
import { useCanReserve } from '../hooks/use-can-reserve';
import { useNow } from '../hooks/use-now';
import { modalityOptions, upcomingBookedClasses } from '../lib/agenda';
import {
  NO_BOOKINGS_TEXT,
  agendaEmptyText,
  agendaGroups,
  bookingGroups,
} from '../lib/agenda-groups';
import { toDayChip } from '../lib/day-chip';
import { canCancelBooking, getReservationStatus } from '../lib/schedule';
import type { GymClass } from '../schemas/class-schema';
import { AgendaContent } from './agenda-content';
import { AgendaFilters } from './agenda-filters';
import { AgendaHeader } from './agenda-header';
import { AgendaTabs } from './agenda-tabs';
import { CancelBookingDialog } from './cancel-booking-dialog';
import type { ClassCardBooking } from './class-card-action';
import { DayStrip } from './day-strip';

type ClassesAgendaProps = {
  academyToday: string;
};

// Container da agenda do aluno: liga dados, estado da tela e reservas aos componentes.
export function ClassesAgenda({ academyToday }: ClassesAgendaProps): ReactElement {
  const agenda = useAgendaData(academyToday);
  const view = useAgendaView(academyToday);
  const reservation = useBookClass(agenda.applyBookingChange);
  const canReserve = useCanReserve();
  const now = useNow();
  const { data } = agenda;
  const bookedClasses =
    data === undefined
      ? undefined
      : upcomingBookedClasses(data.bookings, data.classes, data.changes, now);

  const toBooking = (gymClass: GymClass): ClassCardBooking => ({
    status: getReservationStatus(gymClass, data?.bookedClassIds.has(gymClass.id) ?? false, now),
    isPending: reservation.isPending(gymClass.id),
    canReserve,
    canCancel: canCancelBooking(gymClass, now),
    onReserve: () => reservation.reserve(gymClass.id),
    onCancel: () => reservation.requestCancel(gymClass),
  });

  const isAgenda = view.tab === 'agenda';
  const groups = isAgenda
    ? agendaGroups(data?.classes ?? [], view.selectedDay, view.filter)
    : bookingGroups(bookedClasses ?? []);

  return (
    <div className="flex flex-col gap-7">
      <AgendaHeader
        actions={
          <AgendaTabs
            tab={view.tab}
            bookingCount={bookedClasses?.length}
            onChange={view.changeTab}
          />
        }
      />
      {isAgenda ? (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <DayStrip
            days={agenda.days.map(toDayChip)}
            selectedDay={view.selectedDay}
            onSelect={view.selectDay}
          />
          <AgendaFilters
            modalities={modalityOptions(data?.classes ?? [])}
            filter={view.filter}
            onChange={view.changeFilter}
          />
        </div>
      ) : null}
      <AgendaContent
        load={{ isLoaded: data !== undefined, error: agenda.error, reload: agenda.reload }}
        groups={groups}
        emptyText={isAgenda ? agendaEmptyText(view.filter) : NO_BOOKINGS_TEXT}
        toBooking={toBooking}
      />
      {reservation.cancelTarget === undefined ? null : (
        <CancelBookingDialog
          isOpen={reservation.isCancelDialogOpen}
          gymClass={reservation.cancelTarget}
          isSubmitting={reservation.isPending(reservation.cancelTarget.id)}
          onKeep={reservation.dismissCancel}
          onConfirm={reservation.confirmCancel}
        />
      )}
    </div>
  );
}
