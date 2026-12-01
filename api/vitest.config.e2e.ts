import { defineConfig } from 'vitest/config';
import { resolveE2eDatabaseUrl } from './test/support/e2e-database.js';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // As suítes compartilham o mesmo banco; em paralelo, uma limparia os dados da outra.
    fileParallelism: false,
    globalSetup: ['./test/support/global-setup.ts'],
    // Variável do processo tem prioridade sobre o `.env` no ConfigModule, então o e2e
    // nunca usa o DATABASE_URL de desenvolvimento.
    env: { DATABASE_URL: resolveE2eDatabaseUrl(process.env) },
  },
});
