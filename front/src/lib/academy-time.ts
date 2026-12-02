// Fuso em que a API grava completedOn e define o dia da academia: ver api/src/common/clock/clock.ts (BUSINESS_TIME_ZONE).
export const ACADEMY_TIME_ZONE = 'America/Sao_Paulo';

// O locale en-CA formata a data como AAAA-MM-DD, o formato que a API espera.
const ACADEMY_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: ACADEMY_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Dia (AAAA-MM-DD) em que o instante cai na academia. */
export function toAcademyDay(instant: Date): string {
  return ACADEMY_DAY_FORMATTER.format(instant);
}

// Dia de hoje na academia, não no navegador: perto da virada do dia os dois podem diferir.
export function getAcademyToday(): string {
  return toAcademyDay(new Date());
}
