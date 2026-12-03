'use client';

import { Plus } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { useExerciseDrag } from '../hooks/use-exercise-drag';
import { useExerciseList } from '../hooks/use-exercise-list';
import type { ExerciseFieldArray } from '../hooks/use-workout-editor';
import { WORKOUT_MAX_EXERCISES, type WorkoutFormValues } from '../schemas/workout-form-schema';
import { ExerciseFieldRow } from './exercise-field-row';
import { ExerciseTableHeader } from './exercise-table-header';

type ExerciseFieldsProps = {
  exercises: ExerciseFieldArray;
};

export function ExerciseFields({ exercises }: ExerciseFieldsProps): ReactElement {
  const {
    formState: { errors },
  } = useFormContext<WorkoutFormValues>();
  const list = useExerciseList(exercises);
  const { fields, listRef, isFull, addExercise, removeExercise, moveExercise } = list;
  const drag = useExerciseDrag(listRef, list.reorderExercise);

  return (
    <section
      aria-labelledby="exercises-heading"
      // Sem overflow-hidden: cortaria o menu "Mover" da última linha (os filhos têm o mesmo fundo).
      className="rounded-2xl border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex items-center gap-3">
          <h2 id="exercises-heading" className="text-lg font-semibold text-foreground">
            Exercícios
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-muted" />
            {fields.length} {fields.length === 1 ? 'item' : 'itens'}
          </span>
        </div>
        <p className="text-sm text-muted">Arraste ou clique na alça para reordenar</p>
      </div>

      <ExerciseTableHeader />

      <ol ref={listRef}>
        {fields.map((field, index) => (
          <ExerciseFieldRow
            key={field.id}
            index={index}
            count={fields.length}
            onRemove={() => removeExercise(index)}
            reorder={{
              isDragging: drag.draggingIndex === index,
              onDragStart: (event, onRelease) => drag.startDrag(event, index, onRelease),
              onMove: (to) => moveExercise(index, to),
            }}
          />
        ))}
      </ol>

      <div className="border-t border-border p-4">
        <button
          type="button"
          onClick={addExercise}
          disabled={isFull}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-border-strong text-sm font-semibold text-primary transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus aria-hidden="true" className="size-4" />
          Adicionar exercício
        </button>
        {isFull ? (
          <p className="mt-2 text-center text-sm text-muted">
            Limite de {WORKOUT_MAX_EXERCISES} exercícios por ficha.
          </p>
        ) : null}
      </div>

      {errors.exercises?.message ? (
        <p role="alert" className="px-6 pb-4 text-[13px] text-danger">
          {errors.exercises.message}
        </p>
      ) : null}
    </section>
  );
}
