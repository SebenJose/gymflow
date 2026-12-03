import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import type { CompleteExerciseFormValues } from '../schemas/complete-exercise-form-schema';
import { SetRow } from './set-row';

type SetChecklistProps = {
  setCount: number;
  // Chamado ao marcar uma série como feita: começa o descanso.
  onSetDone: () => void;
};

// Uma linha por série: marca como feita e ajusta repetições e carga do que fez de fato.
export function SetChecklist({ setCount, onSetDone }: SetChecklistProps): ReactElement {
  const {
    formState: { errors },
  } = useFormContext<CompleteExerciseFormValues>();

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-foreground">Séries</legend>
      {Array.from({ length: setCount }, (_, index) => {
        const setErrors = errors.sets?.[index];
        const message = setErrors?.reps?.message ?? setErrors?.loadKg?.message;
        return <SetRow key={index} index={index} error={message} onDone={onSetDone} />;
      })}
    </fieldset>
  );
}
