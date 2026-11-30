// Fuso em que a API grava completedOn: ver api/src/common/clock/clock.ts (BUSINESS_TIME_ZONE).
const ACADEMY_TIME_ZONE = 'America/Sao_Paulo';

// O locale en-CA formata a data como AAAA-MM-DD, o formato que a API espera.
const ACADEMY_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: ACADEMY_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// Dia de hoje na academia, não no navegador: perto da virada do dia os dois podem diferir.
export function getAcademyToday(): string {
  return ACADEMY_DAY_FORMATTER.format(new Date());
}
