import { existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { ROOT_ENV_FILE } from './root-env-file.js';

describe('ROOT_ENV_FILE', () => {
  it('aponta para o .env da raiz do monorepo', () => {
    expect(basename(ROOT_ENV_FILE)).toBe('.env');
    expect(existsSync(join(dirname(ROOT_ENV_FILE), 'pnpm-workspace.yaml'))).toBe(true);
  });
});
