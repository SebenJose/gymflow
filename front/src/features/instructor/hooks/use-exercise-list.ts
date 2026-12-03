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
  moveExercise: (from: number, to: number, focus?: MoveFocus) => void;
  // Pelo arraste: sem mexer no foco, que rolaria a página no meio do gesto.
  reorderExercise: (from: number, to: number) => void;
};

const NAME_INPUT_SELECTOR = 'input[data-exercise-name]';
// Depois de mover, o foco segue o exercício no mesmo tipo de controle que foi usado.
const MOVE_FOCUS_SELECTOR = {
  handle: ['button[data-drag-handle]'],
  // Mesmo sentido do botão usado; na ponta da lista ele some, e o foco vai para o outro.
  up: ['button[data-sr-move="up"]', 'button[data-sr-move]'],
  down: ['button[data-sr-move="down"]', 'button[data-sr-move]'],
} as const;

export type MoveFocus = keyof typeof MOVE_FOCUS_SELECTOR;

type PendingFocus = { index: number; selectors: readonly string[] };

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
    const row = listRef.current?.children[pending.index];
    // O primeiro dos seletores que existir na linha.
    const target = pending.selectors
      .map((selector) => row?.querySelector<HTMLElement>(selector))
      .find((element) => element !== null && element !== undefined);
    target?.focus();
  }, [fields]);

  const addExercise = (): void => {
    pendingFocus.current = { index: fields.length, selectors: [NAME_INPUT_SELECTOR] };
    append(createEmptyExercise());
  };

  const removeExercise = (index: number): void => {
    // Sem a linha removida, a próxima sobe para o índice atual; na última, foca a anterior.
    pendingFocus.current = {
      index: Math.min(index, fields.length - 2),
      selectors: [NAME_INPUT_SELECTOR],
    };
    remove(index);
  };

  const moveExercise = (from: number, to: number, focus: MoveFocus = 'handle'): void => {
    pendingFocus.current = { index: to, selectors: MOVE_FOCUS_SELECTOR[focus] };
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
