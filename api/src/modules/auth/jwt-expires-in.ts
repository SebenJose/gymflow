import type { JwtSignOptions } from '@nestjs/jwt';

type ExpiresIn = NonNullable<JwtSignOptions['expiresIn']>;

// Formatos aceitos pelo `jsonwebtoken`: segundos ("3600") ou número + unidade ("1d", "12h", "30 m").
const EXPIRES_IN_PATTERN = /^(\d+)(?:\s?(ms|s|m|h|d|w|y))?$/i;

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;
// Mesmos fatores da lib `ms`, que o `jsonwebtoken` usa para interpretar a duração.
const MS_PER_UNIT: Record<string, number> = {
  ms: 1,
  s: MS_PER_SECOND,
  m: MS_PER_MINUTE,
  h: MS_PER_HOUR,
  d: MS_PER_DAY,
  w: 7 * MS_PER_DAY,
  y: 365.25 * MS_PER_DAY,
};

/** Valida o `JWT_EXPIRES_IN` vindo do ambiente e o converte para o tipo esperado pelo JWT. */
export function parseExpiresIn(value: string): ExpiresIn {
  if (!isExpiresIn(value)) {
    throw invalidExpiresIn(value);
  }
  return /^\d+$/.test(value) ? Number(value) : value;
}

/**
 * Converte o `JWT_EXPIRES_IN` em milissegundos, para o `maxAge` do cookie de sessão expirar
 * junto com o token. Sem unidade, o valor é em segundos, como no `jsonwebtoken`.
 */
export function expiresInToMs(value: string): number {
  const match = EXPIRES_IN_PATTERN.exec(value);
  if (match === null) {
    throw invalidExpiresIn(value);
  }
  const [, amount, unit = 's'] = match;
  return Number(amount) * (MS_PER_UNIT[unit.toLowerCase()] ?? MS_PER_SECOND);
}

function isExpiresIn(value: string): value is Extract<ExpiresIn, string> {
  return EXPIRES_IN_PATTERN.test(value);
}

function invalidExpiresIn(value: string): Error {
  return new Error(`JWT_EXPIRES_IN inválido: "${value}". Use, por exemplo, "3600", "12h" ou "1d".`);
}
