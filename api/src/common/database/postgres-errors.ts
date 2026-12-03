import { QueryFailedError } from 'typeorm';

const POSTGRES_UNIQUE_VIOLATION = '23505';
const POSTGRES_FOREIGN_KEY_VIOLATION = '23503';
const POSTGRES_CHECK_VIOLATION = '23514';

/**
 * Indica se o erro veio de uma constraint UNIQUE do Postgres. Com `constraint`, só quando foi
 * aquela constraint (ou índice único) — para tabelas com mais de um valor único.
 */
export function isUniqueViolation(error: unknown, constraint?: string): boolean {
  if (!hasPostgresCode(error, POSTGRES_UNIQUE_VIOLATION)) {
    return false;
  }
  return constraint === undefined || violatedConstraint(error) === constraint;
}

/** Indica se o erro veio de uma FOREIGN KEY do Postgres (ex.: remover registro ainda referenciado). */
export function isForeignKeyViolation(error: unknown): boolean {
  return hasPostgresCode(error, POSTGRES_FOREIGN_KEY_VIOLATION);
}

/** Indica se o erro veio de uma constraint CHECK do Postgres. */
export function isCheckViolation(error: unknown): boolean {
  return hasPostgresCode(error, POSTGRES_CHECK_VIOLATION);
}

/** Nome da constraint ou do índice violado, quando o Postgres informa. */
export function violatedConstraint(error: unknown): string | undefined {
  const driverError = driverErrorOf(error);
  if (driverError === undefined || !('constraint' in driverError)) {
    return undefined;
  }
  return typeof driverError.constraint === 'string' ? driverError.constraint : undefined;
}

function hasPostgresCode(error: unknown, code: string): boolean {
  const driverError = driverErrorOf(error);
  return driverError !== undefined && 'code' in driverError && driverError.code === code;
}

// O TypeORM tipa `driverError` como `any`; o erro do driver `pg` traz o SQLSTATE em `code` e o
// nome da constraint em `constraint`.
function driverErrorOf(error: unknown): object | undefined {
  if (!(error instanceof QueryFailedError)) {
    return undefined;
  }
  const driverError: unknown = error.driverError;
  return typeof driverError === 'object' && driverError !== null ? driverError : undefined;
}
