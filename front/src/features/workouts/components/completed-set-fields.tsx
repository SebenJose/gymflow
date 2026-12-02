import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import type { CompleteExerciseFormValues } from '../schemas/complete-exercise-form-schema';

type CompletedSetFieldsProps = {
  setCount: number;
};

// Uma linha por série: o aluno ajusta repetições e carga do que fez de fato.
export function CompletedSetFields({ setCount }: CompletedSetFieldsProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = useFormContext<CompleteExerciseFormValues>();

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-foreground">Séries feitas</legend>
      {Array.from({ length: setCount }, (_, index) => {
        const setErrors = errors.sets?.[index];
        const message = setErrors?.reps?.message ?? setErrors?.loadKg?.message;
        const label = `${index + 1}ª série`;
        return (
          <div key={index} className="flex flex-col gap-1">
            <div className="grid grid-cols-[72px_1fr_1fr] items-center gap-3">
              <span className="text-sm text-muted">{label}</span>
              <Input
                {...register(`sets.${index}.reps`)}
                inputMode="numeric"
                aria-label={`Repetições da ${label}`}
                aria-invalid={setErrors?.reps === undefined ? undefined : true}
              />
              <Input
                {...register(`sets.${index}.loadKg`)}
                inputMode="decimal"
                placeholder="kg"
                aria-label={`Carga em kg da ${label}`}
                aria-invalid={setErrors?.loadKg === undefined ? undefined : true}
              />
            </div>
            {message === undefined ? null : (
              <p role="alert" className="text-[13px] text-danger">
                {label}: {message}
              </p>
            )}
          </div>
        );
      })}
    </fieldset>
  );
}
