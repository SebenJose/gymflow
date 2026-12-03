const SHORT_WEEKDAY = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' });
const DAY_MONTH = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'UTC',
});

// Datas AAAA-MM-DD são dias do calendário: lidas em UTC para o fuso não trocar o dia.
function toUtcDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

/** "24/11" */
export function formatDayMonth(isoDate: string): string {
  return DAY_MONTH.format(toUtcDate(isoDate));
}

/** "Hoje", ou "Seg, 24/11" para outro dia; "Nunca feito" quando não há data. */
export function formatLastDone(isoDate: string | undefined, today: string): string {
  if (isoDate === undefined) return 'Nunca feito';
  if (isoDate === today) return 'Hoje';
  const weekday = SHORT_WEEKDAY.format(toUtcDate(isoDate)).replace('.', '');
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${formatDayMonth(isoDate)}`;
}
