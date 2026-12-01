import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
import type { NextConfig } from 'next';

/**
 * O Next só lê arquivos `.env` de dentro de `front/`, e o do projeto fica na raiz.
 * Só a variável do front é copiada: o arquivo todo traria `NODE_ENV` e `PORT` da API.
 */
function loadApiUrlFromRootEnv(): void {
  const rootEnvFile = join(__dirname, '../.env');
  if (!existsSync(rootEnvFile)) return;
  const { NEXT_PUBLIC_API_URL } = parseEnv(readFileSync(rootEnvFile, 'utf8'));
  if (NEXT_PUBLIC_API_URL) process.env.NEXT_PUBLIC_API_URL ??= NEXT_PUBLIC_API_URL;
}

loadApiUrlFromRootEnv();

const nextConfig: NextConfig = {
  output: 'standalone',
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
