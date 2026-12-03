import { USER_MAX_AGE, USER_MIN_AGE } from './dto/user-constraints.js';

const YEAR_LENGTH = 4;
const MONTH_DAY_START = 5;

/** Idade completa em `today`, com as duas datas em `YYYY-MM-DD`. */
export function ageOn(birthDate: string, today: string): number {
  const years = Number(today.slice(0, YEAR_LENGTH)) - Number(birthDate.slice(0, YEAR_LENGTH));
  const hadBirthday = today.slice(MONTH_DAY_START) >= birthDate.slice(MONTH_DAY_START);
  return hadBirthday ? years : years - 1;
}

/** Nascimento plausível: não está no futuro e dá idade entre 10 e 110 anos. */
export function isPlausibleBirthDate(birthDate: string, today: string): boolean {
  if (birthDate > today) {
    return false;
  }
  const age = ageOn(birthDate, today);
  return age >= USER_MIN_AGE && age <= USER_MAX_AGE;
}
