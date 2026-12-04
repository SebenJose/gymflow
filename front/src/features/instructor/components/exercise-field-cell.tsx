import { useId, type ReactElement, type ReactNode } from 'react';
import type { FieldControlProps } from '@/components/ui/field';

type ExerciseFieldCellProps = {
  label: string;
  // Unidade só para leitor de tela: a visível fica dentro do campo, escondida dele.
  srUnit?: string | undefined;
  error: string | undefined;
  className: string;
  children: (controlProps: FieldControlProps) => ReactNode;
};

// Célula de uma linha da tabela. O rótulo some na grade do desktop (sr-only) mas continua
// ligado ao controle, e o erro aparece logo abaixo do campo.
export function ExerciseFieldCell({
  label,
  srUnit,
  error,
  className,
  children,
}: ExerciseFieldCellProps): ReactElement {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-xs font-medium text-muted xl:sr-only">
        {label}
        {srUnit ? <span className="sr-only"> ({srUnit})</span> : null}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
      })}
      {error ? (
        <p id={errorId} className="text-[13px] text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
