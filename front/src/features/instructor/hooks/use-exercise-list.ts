'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { WORKOUT_MAX_EXERCISES } from '../schemas/workout-form-schema';
import { createEmptyExercise } from '../utils/workout-payload';
import type { ExerciseFieldArray } from './use-workout-editor';

export type MoveDirection = 'up' | 'down';

export type UseExerciseListResult = {
  fields: ExerciseFieldArray['fields'];
  listRef: RefObject<HTMLOListElement | null>;
  isFull: boolean;
  addExercise: () => void;
  removeExercise: (index: number) => void;
  moveExercise: (index: number, direction: MoveDirection) => void;
};

const NAME_INPUT_SELECTOR = 'input[data-exercise-name]';

// Lista de exercícios: ações do formulário e foco. Depois de adicionar, remover ou mover, o campo
// de nome da linha certa recebe o foco, para ele não cair no body quando a linha some.
export function useExerciseList(exercises: ExerciseFieldArray): UseExerciseListResult {
  const { fields, append, remove, swap } = exercises;
  const listRef = useRef<HTMLOListElement>(null);
  const pendingFocusIndex = useRef<number | undefined>(undefined);

  useEffect(() => {
    const index = pendingFocusIndex.current;
    if (index === undefined) return;
    pendingFocusIndex.current = undefined;
    const inputs = listRef.current?.querySelectorAll<HTMLInputElement>(NAME_INPUT_SELECTOR);
    inputs?.[index]?.focus();
  }, [fields]);

  const addExercise = (): void => {
    pendingFocusIndex.current = fields.length;
    append(createEmptyExercise());
  };

  const removeExercise = (index: number): void => {
    // Sem a linha removida, a próxima sobe para o índice atual; na última, foca a anterior.
    pendingFocusIndex.current = Math.min(index, fields.length - 2);
    remove(index);
  };

  const moveExercise = (index: number, direction: MoveDirection): void => {
    const target = direction === 'up' ? index - 1 : index + 1;
    pendingFocusIndex.current = target;
    swap(index, target);
  };

  return {
    fields,
    listRef,
    isFull: fields.length >= WORKOUT_MAX_EXERCISES,
    addExercise,
    removeExercise,
    moveExercise,
  };
}
