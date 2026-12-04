const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const DAYS_IN_WEEK = 7;
const SHORT_DATE = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'America/Sao_Paulo',
});

/** "agora", "há 5 min", "há 3 h", "há 2 dias" e, depois de uma semana, a data ("28/11"). */
export function relativeTime(isoInstant: string, now: Date): string {
  const instant = new Date(isoInstant);
  const elapsed = Math.max(0, now.getTime() - instant.getTime());
  if (elapsed < MINUTE_MS) return 'agora';
  if (elapsed < HOUR_MS) return `há ${Math.floor(elapsed / MINUTE_MS)} min`;
  if (elapsed < DAY_MS) return `há ${Math.floor(elapsed / HOUR_MS)} h`;
  const days = Math.floor(elapsed / DAY_MS);
  if (days < DAYS_IN_WEEK) return days === 1 ? 'ontem' : `há ${days} dias`;
  return SHORT_DATE.format(instant);
}

/** Contador do sino: acima de 9 vira "9+", para caber no selo. */
export function unreadBadge(count: number): string | undefined {
  if (count <= 0) return undefined;
  return count > 9 ? '9+' : String(count);
}
