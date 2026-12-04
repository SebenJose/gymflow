import type { GymClass } from '../schemas/class-schema';
import { toLocalTimeInput } from '../utils/class-datetime';
import { toLocalDayKey, weekDays } from './week';

// getDay() conta a partir do domingo (0).
const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;
// Em weekDays a semana começa na segunda: o domingo é o último dia.
const SUNDAY_POSITION = 6;

export type GridDay = { date: string; label: string; isToday: boolean };
// `cells[i]` são as aulas do horário no dia `days[i]`, na ordem de início.
export type GridRow = { time: string; cells: GymClass[][] };
export type WeekGrid = { days: GridDay[]; rows: GridRow[] };
export type DayClasses = { day: GridDay; classes: GymClass[] };

/** "Qua 26" para AAAA-MM-DD (lido como dia local). */
export function gridDayLabel(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return `${WEEKDAY_LABELS[date.getDay()] ?? ''} ${date.getDate()}`;
}

/**
 * Grade horário × dia da semana. O domingo só entra quando há aula nele (a academia do
 * protótipo não abre aos domingos). Dia e horário seguem o fuso do navegador.
 */
export function buildWeekGrid(
  classes: readonly GymClass[],
  weekStart: string,
  today: string,
): WeekGrid {
  const allDates = weekDays(weekStart);
  const sunday = allDates[SUNDAY_POSITION];
  const inWeek = classes.filter((gymClass) => allDates.includes(toLocalDayKey(gymClass.startsAt)));
  const hasSundayClass = inWeek.some((gymClass) => toLocalDayKey(gymClass.startsAt) === sunday);
  const dates = hasSundayClass ? allDates : allDates.slice(0, SUNDAY_POSITION);
  const times = [...new Set(inWeek.map((gymClass) => toLocalTimeInput(gymClass.startsAt)))].sort();

  return {
    days: dates.map((date) => ({ date, label: gridDayLabel(date), isToday: date === today })),
    rows: times.map((time) => ({
      time,
      cells: dates.map((date) =>
        inWeek.filter(
          (gymClass) =>
            toLocalDayKey(gymClass.startsAt) === date &&
            toLocalTimeInput(gymClass.startsAt) === time,
        ),
      ),
    })),
  };
}

/** A mesma grade lida por dia, só com os dias que têm aula (lista do celular). */
export function classesByDay({ days, rows }: WeekGrid): DayClasses[] {
  return days
    .map((day, index) => ({ day, classes: rows.flatMap((row) => row.cells[index] ?? []) }))
    .filter(({ classes }) => classes.length > 0);
}

/** Aula de hoje em andamento ou a próxima a começar; destacada na grade. */
export function nextClassToday(
  classes: readonly GymClass[],
  today: string,
  now: Date,
): string | undefined {
  return classes
    .filter((gymClass) => toLocalDayKey(gymClass.startsAt) === today)
    .filter((gymClass) => new Date(gymClass.endsAt) > now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .at(0)?.id;
}
