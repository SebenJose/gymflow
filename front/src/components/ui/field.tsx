import { CircleAlert } from 'lucide-react';
import { useId } from 'react';
import type { ReactElement, ReactNode } from 'react';

export type FieldControlProps = {
  id: string;
  'aria-invalid'?: boolean | undefined;
  'aria-describedby'?: string | undefined;
};

type FieldProps = {
  label: string;
  error?: string | undefined;
  // Link curto alinhado à direita do rótulo (ex.: "Esqueceu a senha?").
  labelAction?: ReactNode | undefined;
  children: (controlProps: FieldControlProps) => ReactNode;
};

// O controle é passado por render prop: recebe id e atributos ARIA já ligados ao label e ao erro.
export function Field({ label, error, labelAction, children }: FieldProps): ReactElement {
  const id = useId();
  const errorId = `${id}-error`;
  const hasError = Boolean(error);

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {labelAction}
      </div>
      {children({
        id,
        'aria-invalid': hasError || undefined,
        'aria-describedby': hasError ? errorId : undefined,
      })}
      {hasError ? (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
