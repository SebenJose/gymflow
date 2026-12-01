import { DataSource } from 'typeorm';
import {
  assertTestDatabase,
  databaseNameOf,
  maintenanceUrlOf,
  resolveE2eDatabaseUrl,
} from './e2e-database.js';

/** Setup global do Vitest e2e: cria o banco de teste se ele ainda não existir. */
export default async function setup(): Promise<void> {
  const databaseUrl = resolveE2eDatabaseUrl(process.env);
  const databaseName = databaseNameOf(databaseUrl);
  assertTestDatabase(databaseName);

  const maintenance = new DataSource({ type: 'postgres', url: maintenanceUrlOf(databaseUrl) });
  await maintenance.initialize();
  try {
    const existing: unknown = await maintenance.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName],
    );
    if (Array.isArray(existing) && existing.length === 0) {
      // O nome já foi validado por assertTestDatabase; CREATE DATABASE não aceita parâmetro.
      await maintenance.query(`CREATE DATABASE "${databaseName}"`);
    }
  } finally {
    await maintenance.destroy();
  }
}
