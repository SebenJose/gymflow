import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Sem `globals`, o RTL não consegue registrar a limpeza sozinho: o desmonte entre testes é explícito.
afterEach(() => {
  cleanup();
});
