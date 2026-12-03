import { CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';
import type { AuthFormError } from '../services/auth-service';

type FormErrorProps = {
  error: AuthFormError;
};

// Erro da API abaixo do botão, como no protótipo; role="alert" anuncia a falha para leitores de tela.
export function FormError({ error }: FormErrorProps): ReactElement {
  return (
    <div
      role="alert"
      className="flex flex-col gap-1.5 rounded-[10px] border border-danger/35 bg-danger/10 px-3.5 py-3 text-sm text-danger"
    >
      <p className="flex items-center gap-2.5">
        <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
        {error.message}
      </p>
      {error.details.length > 0 ? (
        <ul className="list-disc pl-6">
          {error.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
