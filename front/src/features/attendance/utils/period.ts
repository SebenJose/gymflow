const DAY_ISO_LENGTH = 10;
const MONTH_KEY_LENGTH = 7;

export type DateRange = { from: string; to: string };

export const PERIOD_OPTIONS = [
  { months: 1, label: 'Último mês' },
  { months: 3, label: 'Últimos 3 meses' },
  { months: 6, label: 'Últimos 6 meses' },
] as const;

export type PeriodMonths = (typeof PERIOD_OPTIONS)[number]['months'];

export const DEFAULT_PERIOD_MONTHS: PeriodMonths = 6;
export const LONGEST_PERIOD_MONTHS: PeriodMonths = 6;

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });
const MONTH_NAME_FORMATTER = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' });

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

// Aritmética de calendário em UTC: não depende do fuso do navegador.
export function shiftIsoDay(isoDay: string, days: number): string {
  const date = new Date(`${isoDay}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, DAY_ISO_LENGTH);
}

// Primeiro dia do mês que fica `monthsBack` meses antes do mês de `today`.
function monthStartIso(today: string, monthsBack: number): string {
  const todayDate = new Date(`${today}T00:00:00Z`);
  const monthStart = new Date(
    Date.UTC(todayDate.getUTCFullYear(), todayDate.getUTCMonth() - monthsBack, 1),
  );
  return monthStart.toISOString().slice(0, DAY_ISO_LENGTH);
}

/** "Últimos N meses": do dia 1 do mês mais antigo até hoje, ambos inclusive. */
export function getPeriodRange(today: string, months: PeriodMonths): DateRange {
  return { from: monthStartIso(today, months - 1), to: today };
}

/** Meses do período, do mais antigo ao atual, no formato AAAA-MM. */
export function getMonthKeys(today: string, months: PeriodMonths): string[] {
  return Array.from({ length: months }, (_, index) =>
    monthStartIso(today, months - 1 - index).slice(0, MONTH_KEY_LENGTH),
  );
}

/** Abreviação do mês para o eixo do gráfico, ex.: "Set". */
export function formatMonthLabel(monthKey: string): string {
  const label = MONTH_LABEL_FORMATTER.format(new Date(`${monthKey}-01T00:00:00Z`)).replace('.', '');
  return capitalize(label);
}

/** Nome completo do mês para leitores de tela, ex.: "Setembro". */
export function formatMonthName(monthKey: string): string {
  return capitalize(MONTH_NAME_FORMATTER.format(new Date(`${monthKey}-01T00:00:00Z`)));
}
