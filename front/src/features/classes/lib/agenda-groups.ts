import type { GymClass } from '../schemas/class-schema';
import {
  DEFAULT_AGENDA_FILTER,
  PERIOD_LABELS,
  classesForDay,
  groupByDay,
  groupByPeriod,
  type AgendaFilter,
} from './agenda';
import { formatDayTitle } from './week';

export type ClassGroup = {
  key: string;
  title: string;
  classes: readonly GymClass[];
};

export type AgendaEmptyText = { title: string; description: string };

export function agendaGroups(
  classes: readonly GymClass[],
  day: string,
  filter: AgendaFilter,
): ClassGroup[] {
  return groupByPeriod(classesForDay(classes, day, filter)).map(({ period, classes: items }) => ({
    key: period,
    title: PERIOD_LABELS[period],
    classes: items,
  }));
}

export function bookingGroups(bookedClasses: readonly GymClass[]): ClassGroup[] {
  return groupByDay(bookedClasses).map(({ day, classes }) => ({
    key: day,
    title: formatDayTitle(day),
    classes,
  }));
}

export function agendaEmptyText(filter: AgendaFilter): AgendaEmptyText {
  const isFiltered =
    filter.modality !== DEFAULT_AGENDA_FILTER.modality ||
    filter.period !== DEFAULT_AGENDA_FILTER.period;
  return isFiltered
    ? { title: 'Nenhuma aula com esses filtros', description: 'Mude a modalidade ou o horário.' }
    : { title: 'Nenhuma aula neste dia', description: 'Escolha outro dia na faixa acima.' };
}

export const NO_BOOKINGS_TEXT: AgendaEmptyText = {
  title: 'Nenhuma reserva',
  description: 'Reserve uma aula na agenda.',
};
