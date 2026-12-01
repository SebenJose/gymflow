import type { BaseSyntheticEvent } from 'react';

// Estado de um envio feito por diálogo (salvar, excluir, cancelar) e o gatilho que o dispara.
// Agrupa o que muda junto para o diálogo receber uma prop em vez de três.
export type Submission = {
  isPending: boolean;
  error: string | undefined;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
};
