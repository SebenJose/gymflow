const LOCALE = 'pt-BR';
const BRL_CURRENCY = 'BRL';
const CENTS_PER_UNIT = 100;
const NO_BREAK_SPACE = /\u00a0/g;
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Datas de dia (AAAA-MM-DD) são lidas como horário local; new Date() as leria em UTC e voltaria um dia.
function parseDate(value: string): Date {
  return new Date(DATE_ONLY_PATTERN.test(value) ? `${value}T00:00:00` : value);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatCents(cents: number): string {
  const formatter = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: BRL_CURRENCY });
  return formatter.format(cents / CENTS_PER_UNIT).replace(NO_BREAK_SPACE, ' ');
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parseDate(value));
}

export function formatTime(value: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(parseDate(value));
}

export function formatWeekdayShort(value: string): string {
  return new Intl.DateTimeFormat(LOCALE, { weekday: 'short' }).format(parseDate(value));
}

export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function initials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  const first = words.at(0)?.charAt(0) ?? '';
  const last = words.length > 1 ? (words.at(-1)?.charAt(0) ?? '') : '';
  return `${first}${last}`.toUpperCase();
}
