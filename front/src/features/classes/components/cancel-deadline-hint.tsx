import type { ReactElement } from 'react';

type CancelDeadlineHintProps = {
  id: string;
};

// Texto visível (não só title) para explicar no celular por que o botão está desativado.
export function CancelDeadlineHint({ id }: CancelDeadlineHintProps): ReactElement {
  return (
    <p id={id} className="text-xs text-muted">
      O cancelamento só é permitido até 2h antes da aula.
    </p>
  );
}
