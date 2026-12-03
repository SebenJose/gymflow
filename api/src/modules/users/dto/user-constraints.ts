export const USER_NAME_MAX_LENGTH = 120;
export const USER_PASSWORD_MIN_LENGTH = 8;
// O bcrypt ignora o que passar de 72 bytes, e acentos e emoji ocupam mais de 1 byte cada.
export const USER_PASSWORD_MAX_BYTES = 72;
/** Telefone guardado só com dígitos: DDD + número fixo (8 dígitos) ou celular (9). */
export const USER_PHONE_PATTERN = /^\d{10,11}$/;
export const USER_PHONE_MAX_LENGTH = 11;
export const USER_CPF_LENGTH = 11;
export const USER_MIN_AGE = 10;
export const USER_MAX_AGE = 110;
/** Meta de treinos no mês: no máximo um por dia. */
export const MONTHLY_WORKOUT_GOAL_MIN = 1;
export const MONTHLY_WORKOUT_GOAL_MAX = 31;
