'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { WORKOUT_MAX_EXERCISES } from '../schemas/workout-form-schema';
import { createEmptyExercise } from '../utils/workout-payload';
import type { ExerciseFieldArray } from './use-workout-editor';

export type UseExerciseListResult = {
  fields: ExerciseFieldArray['fields'];
  listRef: RefObject<HTMLOListElement | null>;
  isFull: boolean;
  addExercise: () => void;
  removeExercise: (index: number) => void;
  // Pelo teclado: o foco segue o exercício na alça.
  moveExercise: (from: number, to: number) => void;
  // Pelo arraste: sem mexer no foco, que rolaria a página no meio do gesto.
  reorderExercise: (from: number, to: number) => void;
};

const NAME_INPUT_SELECTOR = 'input[data-exercise-name]';
const DRAG_HANDLE_SELECTOR = 'button[data-drag-handle]';

type PendingFocus = { index: number; selector: string };

// Lista de exercícios: ações do formulário e foco. Depois de adicionar ou remover, o campo de nome
// da linha certa recebe o foco, para ele não cair no body quando a linha some. Depois de mover,
// o foco fica na alça da linha movida, para as setas seguirem movendo o mesmo exercício.
export function useExerciseList(exercises: ExerciseFieldArray): UseExerciseListResult {
  const { fields, append, remove, move } = exercises;
  const listRef = useRef<HTMLOListElement>(null);
  const pendingFocus = useRef<PendingFocus | undefined>(undefined);

  useEffect(() => {
    const pending = pendingFocus.current;
    if (pending === undefined) return;
    pendingFocus.current = undefined;
    const targets = listRef.current?.querySelectorAll<HTMLElement>(pending.selector);
    targets?.[pending.index]?.focus();
  }, [fields]);

  const addExercise = (): void => {
    pendingFocus.current = { index: fields.length, selector: NAME_INPUT_SELECTOR };
    append(createEmptyExercise());
  };

  const removeExercise = (index: number): void => {
    // Sem a linha removida, a próxima sobe para o índice atual; na última, foca a anterior.
    pendingFocus.current = {
      index: Math.min(index, fields.length - 2),
      selector: NAME_INPUT_SELECTOR,
    };
    remove(index);
  };

  const moveExercise = (from: number, to: number): void => {
    pendingFocus.current = { index: to, selector: DRAG_HANDLE_SELECTOR };
    move(from, to);
  };

  const reorderExercise = (from: number, to: number): void => {
    move(from, to);
  };

  return {
    fields,
    listRef,
    isFull: fields.length >= WORKOUT_MAX_EXERCISES,
    addExercise,
    removeExercise,
    moveExercise,
    reorderExercise,
  };
}
