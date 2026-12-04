'use client';

import { useEffect, useRef, useState } from 'react';
import type { Workout } from '@/features/workouts';
import { ApiError } from '@/lib/api-error';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import { reorderStudentWorkouts } from '../services/instructor-service';
import { applyOrder, keepExisting, moveItem } from '../utils/apply-order';

const ERROR_TITLE = 'Não foi possível salvar a ordem das fichas';
const UNEXPECTED_ERROR_MESSAGE = 'Tente novamente.';
const OUTDATED_MESSAGE =
  'A lista de fichas mudou em outro lugar. Ela foi recarregada; tente de novo.';
const CONFLICT_STATUS = 409;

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
 * espera e grava só a ordem mais recente. Se falhar, a tela volta à última ordem gravada. Um 409
 * quer dizer que as fichas do aluno mudaram em outro lugar: `onOutdated` recarrega a lista.
 * Quem usa remonta com `key={studentId}` ao trocar de aluno.
 */
export function useWorkoutOrder(
  studentId: string,
  workouts: readonly Workout[],
  onOutdated: () => void,
): UseWorkoutOrderResult {
  const [order, setOrder] = useState<readonly string[] | undefined>(undefined);
  // Depois de um 409, a lista recarregada (outro array) traz a ordem do servidor: a local sai só
  // quando ela chega, para a tela não voltar antes à ordem da primeira carga.
  const [staleList, setStaleList] = useState<readonly Workout[] | undefined>(undefined);
  if (staleList !== undefined && staleList !== workouts) {
    setStaleList(undefined);
    setOrder(undefined);
  }
  const ordered = applyOrder(workouts, order);
  // Refs para a fila: a gravação termina depois de vários renders.
  const latest = useRef<readonly string[]>([]);
  const saved = useRef<readonly string[] | undefined>(undefined);
  const isSaving = useRef(false);
  const pending = useRef<readonly string[] | undefined>(undefined);
  // A fila roda depois de vários renders: lê sempre a lista atual (exclusões no meio do caminho).
  const current = useRef(workouts);
  useEffect(() => {
    current.current = workouts;
  });
  // A ordem pedida, ajustada à lista atual: sem as excluídas e com as novas no fim.
  const fit = (ids: readonly string[]): string[] => idsOf(applyOrder(current.current, ids));

  const show = (ids: readonly string[]): void => {
    latest.current = ids;
    setOrder(ids);
  };

  const persist = async (requested: readonly string[]): Promise<void> => {
    if (isSaving.current) {
      pending.current = requested;
      return;
    }
    const ids = fit(requested);
    // Fichas excluídas depois da última gravação saem da referência de comparação e de volta.
    const baseline = keepExisting(saved.current ?? idsOf(current.current), current.current);
    if (sameIds(ids, baseline)) return;
    isSaving.current = true;
    try {
      await reorderStudentWorkouts(studentId, ids);
      saved.current = ids;
    } catch (cause: unknown) {
      const isOutdated = cause instanceof ApiError && cause.statusCode === CONFLICT_STATUS;
      toast.error(
        ERROR_TITLE,
        isOutdated ? OUTDATED_MESSAGE : toErrorMessage(cause, UNEXPECTED_ERROR_MESSAGE),
      );
      pending.current = undefined;
      show(baseline);
      if (isOutdated) {
        // A lista recarregada vem na ordem do servidor: a ordem local não pode passar por cima.
        latest.current = [];
        saved.current = undefined;
        setStaleList(current.current);
        onOutdated();
      }
    } finally {
      isSaving.current = false;
    }
    const next = pending.current;
    pending.current = undefined;
    if (next !== undefined) await persist(next);
  };

  // Parte da última ordem mostrada, não da deste render: o arraste chama `move` de um quadro de
  // animação que pode rodar antes de o callback novo chegar ao hook de arraste.
  const shown = (): string[] =>
    latest.current.length > 0 ? fit(latest.current) : idsOf(current.current);

  const move = (from: number, to: number): void => {
    show(moveItem(shown(), from, to));
  };

  const moveAndSave = (from: number, to: number): void => {
    const ids = moveItem(shown(), from, to);
    show(ids);
    void persist(ids);
  };

  const save = (): void => {
    if (latest.current.length > 0) void persist(fit(latest.current));
  };

  return { ordered, move, moveAndSave, save };
}
