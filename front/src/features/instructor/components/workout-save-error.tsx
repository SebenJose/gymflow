import { CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';
import type { ApiError } from '@/lib/api-error';

type WorkoutSaveErrorProps = {
  error: ApiError;
};

// Erro da API acima do formulário; os detalhes (ex.: validação 400) aparecem em lista.
export function WorkoutSaveError({ error }: WorkoutSaveErrorProps): ReactElement {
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
