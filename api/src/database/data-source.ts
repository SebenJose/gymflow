import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { ROOT_ENV_FILE } from '../common/config/root-env-file.js';
import { ENTITIES_GLOB, MIGRATIONS_GLOB } from './database-paths.js';

/*
 * Data source usado só pela CLI do TypeORM (`pnpm migration:*`). Ela roda fora do Nest,
 * sem `ConfigService`, então lê o `.env` da raiz e o `process.env` diretamente.
 * Variáveis já definidas no ambiente têm prioridade sobre o arquivo.
 */
if (existsSync(ROOT_ENV_FILE)) {
  process.loadEnvFile(ROOT_ENV_FILE);
}

const databaseUrl = process.env.DATABASE_URL;
if (databaseUrl === undefined || databaseUrl === '') {
  throw new Error('DATABASE_URL não definida (no ambiente ou no .env da raiz).');
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [ENTITIES_GLOB],
  migrations: [MIGRATIONS_GLOB],
});
