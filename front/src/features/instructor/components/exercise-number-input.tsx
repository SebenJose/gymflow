import type { ComponentProps, ReactElement } from 'react';
import { EXERCISE_INPUT_CLASSES } from '../constants/exercise-table';

type ExerciseNumberInputProps = ComponentProps<'input'> & {
  // Unidade dentro do campo, como no protótipo ("40 kg", "90s").
  unit: string | undefined;
};

export function ExerciseNumberInput({ unit, ...rest }: ExerciseNumberInputProps): ReactElement {
  if (unit === undefined) return <input {...rest} className={EXERCISE_INPUT_CLASSES} />;
  return (
    <div className="relative">
      <input {...rest} className={`${EXERCISE_INPUT_CLASSES} pr-10`} />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted"
      >
        {unit}
      </span>
    </div>
  );
}
