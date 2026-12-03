export { addDays } from '../../common/dates/add-days.js';

/**
 * Offset fixo de São Paulo (sem horário de verão desde 2019), para montar os horários das aulas
 * no fuso da academia.
 */
const BUSINESS_UTC_OFFSET = '-03:00';

/** Horário `HH:mm` de um dia `YYYY-MM-DD`, no fuso da academia. */
export function atBusinessTime(isoDate: string, time: string): Date {
  return new Date(`${isoDate}T${time}:00${BUSINESS_UTC_OFFSET}`);
}
