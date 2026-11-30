const DAYS_PER_WEEK = 7;
const PAD_LENGTH = 2;
// Folga de um dia de cada lado: o servidor filtra pelo dia no fuso da academia e o
// agrupamento usa o dia no fuso do navegador. Com a folga, nenhuma aula da semana se perde.
const RANGE_MARGIN_DAYS = 1;

const WEEK_LABEL_FORMAT = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
const DAY_TITLE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export type DateRange = { from: string; to: string };

function pad(value: number): string {
  return String(value).padStart(PAD_LENGTH, '0');
}

// Datas AAAA-MM-DD são lidas como horário local, como em lib/format.
function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00`);
}

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Dia no fuso do navegador de um instante ISO, no formato AAAA-MM-DD. */
export function toLocalDayKey(isoDateTime: string): string {
  return toIsoDate(new Date(isoDateTime));
}

export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** A semana começa na segunda-feira. getDay() conta a partir do domingo (0). */
export function startOfWeek(isoDate: string): string {
  const sundayBasedWeekday = parseIsoDate(isoDate).getDay();
  const daysSinceMonday = (sundayBasedWeekday + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  return addDays(isoDate, -daysSinceMonday);
}

export function weekDays(weekStart: string): string[] {
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(weekStart, index));
}

/** Intervalo inclusivo buscado na API: a semana mais uma folga antes e depois. */
export function weekFetchRange(weekStart: string): DateRange {
  return {
    from: addDays(weekStart, -RANGE_MARGIN_DAYS),
    to: addDays(weekStart, DAYS_PER_WEEK + RANGE_MARGIN_DAYS - 1),
  };
}

export function formatWeekLabel(weekStart: string): string {
  const weekEnd = addDays(weekStart, DAYS_PER_WEEK - 1);
  const start = WEEK_LABEL_FORMAT.format(parseIsoDate(weekStart));
  const end = WEEK_LABEL_FORMAT.format(parseIsoDate(weekEnd));
  return `${start} – ${end}`;
}

export function formatDayTitle(isoDate: string): string {
  const text = DAY_TITLE_FORMAT.format(parseIsoDate(isoDate));
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}
