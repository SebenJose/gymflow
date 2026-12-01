/**
 * Banco usado pelos testes e2e. Nunca é o de desenvolvimento: as suítes esvaziam
 * todas as tabelas, então o nome precisa terminar em `_test`.
 */
export const DEFAULT_E2E_DATABASE_URL = 'postgresql://gymflow:gymflow@localhost:5432/gymflow_test';

const TEST_DATABASE_SUFFIX = '_test';
// Só letras minúsculas, dígitos e `_`: o nome entra num `CREATE DATABASE`, que não aceita parâmetro.
const SAFE_DATABASE_NAME = /^[a-z0-9_]+$/;
const MAINTENANCE_DATABASE = 'postgres';

export function resolveE2eDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const configured = env['E2E_DATABASE_URL'];
  return configured === undefined || configured === '' ? DEFAULT_E2E_DATABASE_URL : configured;
}

export function databaseNameOf(databaseUrl: string): string {
  return decodeURIComponent(new URL(databaseUrl).pathname.replace(/^\//, ''));
}

/** URL do banco de manutenção do mesmo servidor, usada para criar o banco de teste. */
export function maintenanceUrlOf(databaseUrl: string): string {
  const url = new URL(databaseUrl);
  url.pathname = `/${MAINTENANCE_DATABASE}`;
  return url.toString();
}

/** Lança erro se o banco não for claramente de teste, para nunca apagar dados reais. */
export function assertTestDatabase(databaseName: string): void {
  if (!databaseName.endsWith(TEST_DATABASE_SUFFIX) || !SAFE_DATABASE_NAME.test(databaseName)) {
    throw new Error(
      `Os testes e2e apagam todas as tabelas e só rodam em banco cujo nome termine em ` +
        `"${TEST_DATABASE_SUFFIX}" (letras minúsculas, dígitos e "_"); recebido: "${databaseName}". ` +
        `Ajuste E2E_DATABASE_URL.`,
    );
  }
}
