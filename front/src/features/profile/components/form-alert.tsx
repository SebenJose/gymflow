import { CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';

type FormAlertProps = {
  message: string;
};

// Erro devolvido pela API ao salvar; role="alert" anuncia a falha para leitores de tela.
export function FormAlert({ message }: FormAlertProps): ReactElement {
  return (
    <p
      role="alert"
      className="flex items-center gap-2.5 rounded-[10px] border border-danger/35 bg-danger/10 px-3.5 py-3 text-sm text-danger"
    >
      <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
      {message}
    </p>
  );
}
