import type { Completion } from '@/features/workouts';

const DAYS_PER_WEEK = 7;
// getUTCDay() conta a partir do domingo (0); a grade começa na segunda-feira.
const MONDAY_FIRST_SHIFT = 6;
const PAD_LENGTH = 2;
// Tamanho de "AAAA-MM", o prefixo de ano e mês de uma data AAAA-MM-DD.
const YEAR_MONTH_LENGTH = 7;
const ISO_DATE_LENGTH = 10;
const MONTH_NAME_FORMAT = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' });

export type MonthCell = {
  isoDate: string;
  day: number;
  isToday: boolean;
  isFuture: boolean;
  isTrained: boolean;
};

export type MonthGrid = {
  monthName: string;
  // null são as casas vazias antes do dia 1 (a semana começa na segunda).
  cells: readonly (MonthCell | null)[];
};

function pad(value: number): string {
  return String(value).padStart(PAD_LENGTH, '0');
}

/** Primeiro dia do mês de uma data AAAA-MM-DD. */
export function monthStart(isoDate: string): string {
  return `${isoDate.slice(0, YEAR_MONTH_LENGTH)}-01`;
}

/** Segunda-feira da semana de uma data AAAA-MM-DD (a semana da academia começa na segunda). */
export function weekStart(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  const daysSinceMonday = (date.getUTCDay() + MONDAY_FIRST_SHIFT) % DAYS_PER_WEEK;
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);
  return date.toISOString().slice(0, ISO_DATE_LENGTH);
}

/** Quantos dias do conjunto caem entre `from` e `to`, inclusive. */
export function countDaysBetween(days: ReadonlySet<string>, from: string, to: string): number {
  return [...days].filter((day) => day >= from && day <= to).length;
}

/** Dias distintos com conclusão. Uma data é um dia inteiro, então basta o conjunto de strings. */
export function getTrainedDays(completions: readonly Completion[]): ReadonlySet<string> {
  return new Set(completions.map((completion) => completion.completedOn));
}

// Aritmética em UTC: a data é só um dia do calendário, sem fuso envolvido.
export function buildMonthGrid(today: string, trainedDays: ReadonlySet<string>): MonthGrid {
  const year = Number(today.slice(0, 4));
  const monthIndex = Number(today.slice(5, YEAR_MONTH_LENGTH)) - 1;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const firstSundayBasedWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const leadingBlanks = (firstSundayBasedWeekday + MONDAY_FIRST_SHIFT) % DAYS_PER_WEEK;

  const blanks: (MonthCell | null)[] = Array.from({ length: leadingBlanks }, () => null);
  const days: MonthCell[] = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    const isoDate = `${today.slice(0, YEAR_MONTH_LENGTH)}-${pad(day)}`;
    return {
      isoDate,
      day,
      isToday: isoDate === today,
      isFuture: isoDate > today,
      isTrained: trainedDays.has(isoDate),
    };
  });

  return {
    monthName: MONTH_NAME_FORMAT.format(new Date(Date.UTC(year, monthIndex, 1))),
    cells: [...blanks, ...days],
  };
}
