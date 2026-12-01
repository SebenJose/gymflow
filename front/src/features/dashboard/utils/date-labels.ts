const LONG_DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const MORNING_END_HOUR = 12;
const AFTERNOON_END_HOUR = 18;

// AAAA-MM-DD é lido como horário local, como em lib/format.
function parseIsoDay(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00`);
}

/** Data por extenso com a inicial maiúscula, ex.: "Quarta-feira, 30 de novembro". */
export function formatLongDate(isoDate: string): string {
  const text = LONG_DATE_FORMAT.format(parseIsoDay(isoDate));
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

export function greetingForHour(hour: number): string {
  if (hour < MORNING_END_HOUR) return 'Bom dia';
  if (hour < AFTERNOON_END_HOUR) return 'Boa tarde';
  return 'Boa noite';
}
