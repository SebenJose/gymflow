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
  children: (controlProps: FieldControlProps) => ReactNode;
};

// O controle é passado por render prop: recebe id e atributos ARIA já ligados ao label e ao erro.
export function Field({ label, error, children }: FieldProps): ReactElement {
  const id = useId();
  const errorId = `${id}-error`;
  const hasError = Boolean(error);

  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': hasError || undefined,
        'aria-describedby': hasError ? errorId : undefined,
      })}
      {hasError ? (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
