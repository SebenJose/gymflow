'use client';

import { useRef, useState } from 'react';
import type { Workout } from '@/features/workouts';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import { reorderStudentWorkouts } from '../services/instructor-service';
import { applyOrder, keepExisting, moveItem } from '../utils/apply-order';

const ERROR_TITLE = 'Não foi possível salvar a ordem das fichas';
const UNEXPECTED_ERROR_MESSAGE = 'Tente novamente.';

export type UseWorkoutOrderResult = {
  ordered: readonly Workout[];
  // Só na tela, durante o arraste; `save` grava ao soltar.
  move: (from: number, to: number) => void;
  // Teclado e menu: move e já grava.
  moveAndSave: (from: number, to: number) => void;
  save: () => void;
};

const idsOf = (workouts: readonly Workout[]): string[] => workouts.map((workout) => workout.id);
const sameIds = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((id, index) => id === b[index]);

/**
 * Ordem das fichas na tela, gravada pela API. Uma gravação por vez: a que chega durante outra
 * espera e grava só a ordem mais recente. Se falhar, a tela volta à última ordem gravada.
 */
export function useWorkoutOrder(
  studentId: string,
  workouts: readonly Workout[],
): UseWorkoutOrderResult {
  const [order, setOrder] = useState<readonly string[] | undefined>(undefined);
  const ordered = applyOrder(workouts, order);
  // Refs para a fila: a gravação termina depois de vários renders.
  const latest = useRef<readonly string[]>([]);
  const saved = useRef<readonly string[] | undefined>(undefined);
  const isSaving = useRef(false);
  const pending = useRef<readonly string[] | undefined>(undefined);

  const show = (ids: readonly string[]): void => {
    latest.current = ids;
    setOrder(ids);
  };

  const persist = async (ids: readonly string[]): Promise<void> => {
    if (isSaving.current) {
      pending.current = ids;
      return;
    }
    // Fichas excluídas depois da última gravação saem da referência de comparação e de volta.
    const baseline = keepExisting(saved.current ?? idsOf(workouts), workouts);
    if (sameIds(ids, baseline)) return;
    isSaving.current = true;
    try {
      await reorderStudentWorkouts(studentId, ids);
      saved.current = ids;
    } catch (cause: unknown) {
      toast.error(ERROR_TITLE, toErrorMessage(cause, UNEXPECTED_ERROR_MESSAGE));
      pending.current = undefined;
      show(baseline);
    } finally {
      isSaving.current = false;
    }
    const next = pending.current;
    pending.current = undefined;
    if (next !== undefined) await persist(next);
  };

  const move = (from: number, to: number): void => {
    show(moveItem(idsOf(ordered), from, to));
  };

  const moveAndSave = (from: number, to: number): void => {
    const ids = moveItem(idsOf(ordered), from, to);
    show(ids);
    void persist(ids);
  };

  const save = (): void => {
    if (latest.current.length > 0) void persist(latest.current);
  };

  return { ordered, move, moveAndSave, save };
}
