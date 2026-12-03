import { Trash2 } from 'lucide-react';
import type { PointerEvent, ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import {
  EXERCISE_INPUT_CLASSES,
  EXERCISE_TRACK_CLASSES,
  ICON_BUTTON_DANGER_CLASSES,
} from '../constants/exercise-table';
import type { WorkoutFormValues } from '../schemas/workout-form-schema';
import { ExerciseFieldCell } from './exercise-field-cell';
import { ExerciseDragHandle } from './exercise-drag-handle';
import { ExerciseNumberInput } from './exercise-number-input';

type NumericFieldName = 'sets' | 'reps' | 'loadKg' | 'restSeconds';

const NUMERIC_FIELDS: readonly {
  name: NumericFieldName;
  label: string;
  inputMode: 'numeric' | 'decimal';
  unit?: string;
  srUnit?: string;
}[] = [
  { name: 'sets', label: 'Séries', inputMode: 'numeric' },
  { name: 'reps', label: 'Repetições', inputMode: 'numeric' },
  { name: 'loadKg', label: 'Carga', inputMode: 'decimal', unit: 'kg', srUnit: 'quilos' },
  { name: 'restSeconds', label: 'Descanso', inputMode: 'numeric', unit: 's', srUnit: 'segundos' },
];

// Mobile: duas colunas; a partir de xl, a grade (abaixo disso as colunas ficam estreitas demais) da tabela.
const ROW_CLASSES = `grid grid-cols-2 items-start gap-3 border-t border-border px-4 py-4 transition-colors xl:px-6 xl:py-3 ${EXERCISE_TRACK_CLASSES}`;

// Reordenar a linha: arrastar pela alça ou mover pelo teclado.
export type ExerciseReorder = {
  isDragging: boolean;
  // `onRelease`: fim do gesto; `wasTap` quando soltou sem arrastar (clique simples na alça).
  onDragStart: (event: PointerEvent<HTMLElement>, onRelease: (wasTap: boolean) => void) => void;
  onMove: (to: number) => void;
};

type ExerciseFieldRowProps = {
  index: number;
  count: number;
  onRemove: () => void;
  reorder: ExerciseReorder;
};

export function ExerciseFieldRow({
  index,
  count,
  onRemove,
  reorder,
}: ExerciseFieldRowProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = useFormContext<WorkoutFormValues>();
  const rowErrors = errors.exercises?.[index];

  return (
    <li className={`${ROW_CLASSES} ${reorder.isDragging ? 'bg-surface-2' : ''}`}>
      <div className="col-span-1 flex h-10 items-center">
        <ExerciseDragHandle index={index} count={count} reorder={reorder} />
      </div>

      <ExerciseFieldCell
        label="Exercício"
        error={rowErrors?.name?.message}
        className="col-span-2 xl:col-span-1"
      >
        {(controlProps) => (
          <input
            {...controlProps}
            {...register(`exercises.${index}.name`)}
            data-exercise-name
            className={EXERCISE_INPUT_CLASSES}
          />
        )}
      </ExerciseFieldCell>

      {NUMERIC_FIELDS.map((field) => (
        <ExerciseFieldCell
          key={field.name}
          label={field.label}
          srUnit={field.srUnit}
          error={rowErrors?.[field.name]?.message}
          className="col-span-1"
        >
          {(controlProps) => (
            <ExerciseNumberInput
              {...controlProps}
              {...register(`exercises.${index}.${field.name}`)}
              inputMode={field.inputMode}
              unit={field.unit}
            />
          )}
        </ExerciseFieldCell>
      ))}

      <ExerciseFieldCell
        label="Observação"
        error={rowErrors?.notes?.message}
        className="col-span-2 xl:col-span-1"
      >
        {(controlProps) => (
          <input
            {...controlProps}
            {...register(`exercises.${index}.notes`)}
            placeholder="Opcional"
            className={EXERCISE_INPUT_CLASSES}
          />
        )}
      </ExerciseFieldCell>

      {/* No celular, a lixeira sobe para a linha da alça. */}
      <div className="col-span-1 flex h-10 items-center justify-end max-xl:col-start-2 max-xl:row-start-1">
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
