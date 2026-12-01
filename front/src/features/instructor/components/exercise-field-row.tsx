import { Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { CONTROL_BASE_CLASSES } from '@/components/ui/input';
import { ICON_BUTTON_DANGER_CLASSES, EXERCISE_TRACK_CLASSES } from '../constants/exercise-table';
import type { WorkoutFormValues } from '../schemas/workout-form-schema';
import { ExerciseFieldCell } from './exercise-field-cell';
import type { MoveDirection } from '../hooks/use-exercise-list';
import { ExerciseMoveButtons } from './exercise-move-buttons';

type NumericFieldName = 'sets' | 'reps' | 'loadKg' | 'restSeconds';

const NUMERIC_FIELDS: readonly {
  name: NumericFieldName;
  label: string;
  inputMode: 'numeric' | 'decimal';
}[] = [
  { name: 'sets', label: 'Séries', inputMode: 'numeric' },
  { name: 'reps', label: 'Repetições', inputMode: 'numeric' },
  { name: 'loadKg', label: 'Carga (kg)', inputMode: 'decimal' },
  { name: 'restSeconds', label: 'Descanso (s)', inputMode: 'numeric' },
];

const INPUT_CLASSES = `${CONTROL_BASE_CLASSES} h-10`;
// Mobile: duas colunas; a partir de md, a grade da tabela.
const ROW_CLASSES = `grid grid-cols-2 items-start gap-3 border-t border-border px-4 py-4 md:px-6 md:py-3 ${EXERCISE_TRACK_CLASSES}`;

type ExerciseFieldRowProps = {
  index: number;
  count: number;
  onRemove: () => void;
  // Ausente na edição: a posição dos exercícios salvos é da API.
  onMove: ((direction: MoveDirection) => void) | undefined;
};

export function ExerciseFieldRow({
  index,
  count,
  onRemove,
  onMove,
}: ExerciseFieldRowProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = useFormContext<WorkoutFormValues>();
  const rowErrors = errors.exercises?.[index];

  return (
    <li className={ROW_CLASSES}>
      {onMove ? (
        <div className="col-span-2 md:col-span-1">
          <ExerciseMoveButtons index={index} count={count} onMove={onMove} />
        </div>
      ) : (
        <div aria-hidden="true" className="hidden md:block" />
      )}

      <ExerciseFieldCell
        label="Exercício"
        error={rowErrors?.name?.message}
        className="col-span-2 md:col-span-1"
      >
        {(controlProps) => (
          <input
            {...controlProps}
            {...register(`exercises.${index}.name`)}
            data-exercise-name
            className={INPUT_CLASSES}
          />
        )}
      </ExerciseFieldCell>

      {NUMERIC_FIELDS.map((field) => (
        <ExerciseFieldCell
          key={field.name}
          label={field.label}
          error={rowErrors?.[field.name]?.message}
          className="col-span-1"
        >
          {(controlProps) => (
            <input
              {...controlProps}
              {...register(`exercises.${index}.${field.name}`)}
              inputMode={field.inputMode}
              className={INPUT_CLASSES}
            />
          )}
        </ExerciseFieldCell>
      ))}

      <ExerciseFieldCell
        label="Observação"
        error={rowErrors?.notes?.message}
        className="col-span-2 md:col-span-1"
      >
        {(controlProps) => (
          <input
            {...controlProps}
            {...register(`exercises.${index}.notes`)}
            placeholder="Opcional"
            className={INPUT_CLASSES}
          />
        )}
      </ExerciseFieldCell>

      <div className="col-span-2 flex justify-end md:col-span-1">
        <button
          type="button"
          aria-label={`Remover exercício ${index + 1}`}
          disabled={count <= 1}
          onClick={onRemove}
          className={ICON_BUTTON_DANGER_CLASSES}
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </div>
    </li>
  );
}
