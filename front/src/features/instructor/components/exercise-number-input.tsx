import type { ComponentProps, ReactElement } from 'react';
import { CONTROL_BASE_CLASSES } from '@/components/ui/input';

type ExerciseNumberInputProps = ComponentProps<'input'> & {
  // Unidade dentro do campo, como no protótipo ("40 kg", "90s").
  unit: string | undefined;
};

export function ExerciseNumberInput({ unit, ...rest }: ExerciseNumberInputProps): ReactElement {
  if (unit === undefined) return <input {...rest} className={`${CONTROL_BASE_CLASSES} h-10`} />;
  return (
    <div className="relative">
      <input {...rest} className={`${CONTROL_BASE_CLASSES} h-10 pr-10`} />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted"
      >
        {unit}
      </span>
    </div>
  );
}
