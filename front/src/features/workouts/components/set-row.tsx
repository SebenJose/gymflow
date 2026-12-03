import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { cn } from '@/lib/cn';
import type { CompleteExerciseFormValues } from '../schemas/complete-exercise-form-schema';

const NUMBER_INPUT_CLASSES =
  'w-12 rounded-md border border-border bg-background px-2 py-1 text-right text-sm text-foreground tabular-nums focus-visible:ring-2 focus-visible:ring-primary aria-invalid:border-danger';

type SetRowProps = {
  index: number;
  error: string | undefined;
  onDone: () => void;
};

export function SetRow({ index, error, onDone }: SetRowProps): ReactElement {
  const { register, watch, setValue } = useFormContext<CompleteExerciseFormValues>();
  const isDone = watch(`sets.${index}.done`);
  const label = `${index + 1}ª série`;

  const toggle = (): void => {
    setValue(`sets.${index}.done`, !isDone);
    if (!isDone) onDone();
  };

  return (
    <div className="flex flex-col gap-1">
      <div
        className={cn(
          'flex items-center gap-3 rounded-xl border px-3.5 py-2.5',
          isDone ? 'border-success/30 bg-success/10' : 'border-border',
        )}
      >
        <button
          type="button"
          onClick={toggle}
          aria-pressed={isDone}
          aria-label={`Marcar a ${label} como feita`}
          className={cn(
            'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 focus-visible:ring-2 focus-visible:ring-primary',
            isDone ? 'border-success text-success' : 'border-muted',
          )}
        >
          {isDone ? <Check aria-hidden="true" className="size-3" strokeWidth={3} /> : null}
        </button>
        <span className="flex-1 text-sm font-medium text-foreground">{label}</span>
        <label className="flex items-center gap-1.5 text-[13px] text-muted">
          <input
            {...register(`sets.${index}.reps`)}
            inputMode="numeric"
            aria-label={`Repetições da ${label}`}
            aria-invalid={error === undefined ? undefined : true}
            className={NUMBER_INPUT_CLASSES}
          />
          reps
        </label>
        <label className="flex items-center gap-1.5 text-[13px] text-muted">
          <input
            {...register(`sets.${index}.loadKg`)}
            inputMode="decimal"
            placeholder="—"
            aria-label={`Carga em kg da ${label}`}
            className={NUMBER_INPUT_CLASSES}
          />
          kg
        </label>
      </div>
      {error === undefined ? null : (
        <p role="alert" className="text-[13px] text-danger">
          {label}: {error}
        </p>
      )}
    </div>
  );
}
