import { join } from 'node:path';

/**
 * O `.env` fica na raiz do monorepo, mas a API roda de dentro de `api/`.
 * O caminho parte deste arquivo (em `src/` ou `dist/`) para não depender do diretório de execução.
 */
export const ROOT_ENV_FILE = join(import.meta.dirname, '../../../../.env');
