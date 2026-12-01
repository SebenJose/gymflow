import { extname, join } from 'node:path';

/**
 * Extensão deste próprio arquivo: `.ts` quando o código roda direto do fonte (Vitest)
 * e `.js` depois do build (`dist/`). Filtrar por ela evita carregar os `.d.ts` que o
 * build também gera em `dist/`.
 */
const MODULE_EXTENSION = extname(import.meta.filename);

/** Migrations ao lado deste arquivo, em `src/` ou `dist/`, conforme onde o código está rodando. */
export const MIGRATIONS_GLOB = join(import.meta.dirname, 'migrations', `*${MODULE_EXTENSION}`);

/** Entidades de todos os módulos; a CLI do TypeORM não tem o `autoLoadEntities` do Nest. */
export const ENTITIES_GLOB = join(
  import.meta.dirname,
  '..',
  'modules',
  '**',
  'entities',
  `*.entity${MODULE_EXTENSION}`,
);
