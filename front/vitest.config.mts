import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the `@/*` alias declared in tsconfig.json. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
    // Fuso fixo para o teste ser o mesmo em qualquer máquina; a academia opera em São Paulo.
    env: { TZ: 'America/Sao_Paulo' },
  },
});
