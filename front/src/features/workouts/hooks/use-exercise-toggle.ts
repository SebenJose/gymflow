'use client';

import { useMemo, useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';
import { toast } from '@/stores/toast-store';
import { completeExercise, undoCompletion } from '../services/completions-service';
import { getWorkout } from '../services/workouts-service';
import type { CompleteExerciseBody } from '../utils/complete-exercise-payload';

// 409 ao concluir: o servidor já tem a conclusão de hoje (ex.: outro aparelho).
const ALREADY_COMPLETED_STATUS = 409;
// 404 ao desfazer: ficha removida ou de outro aluno, exercício removido ou nada a desfazer.
const NOT_FOUND_STATUS = 404;
const SAVE_ERROR_TITLE = 'Não foi possível salvar';
const SAVE_ERROR_HINT = 'Verifique sua conexão e tente novamente.';

export type ExerciseToggle = {
  completedIds: ReadonlySet<string>;
  savingIds: ReadonlySet<string>;
  // `details` só vale ao concluir: séries feitas e comentário. Sem ele, vale o prescrito.
  // Resolve true quando a mudança ficou salva; false se foi revertida ou ignorada.
  toggle: (exerciseId: string, details?: CompleteExerciseBody) => Promise<boolean>;
};

// Valor local de cada exercício tocado. Guardado por ID: salvar ou reverter um exercício
// nunca mexe nos outros.
type Overrides = Readonly<Record<string, boolean>>;

function withId(ids: ReadonlySet<string>, id: string, present: boolean): ReadonlySet<string> {
  const next = new Set(ids);
  if (present) {
    next.add(id);
  } else {
    next.delete(id);
  }
  return next;
}

async function saveChange(
  workoutId: string,
  exerciseId: string,
  completed: boolean,
  details: CompleteExerciseBody | undefined,
): Promise<void> {
  if (completed) {
    await completeExercise(workoutId, exerciseId, details);
  } else {
    await undoCompletion(workoutId, exerciseId);
  }
}

// O 404 do DELETE também vem de ficha removida ou exercício removido (a conclusão continua no
// histórico). Por isso só conta como desfeito se a ficha responder e ainda tiver o exercício.
async function isExerciseInWorkout(workoutId: string, exerciseId: string): Promise<boolean> {
  try {
    const workout = await getWorkout(workoutId);
    return workout.exercises.some((exercise) => exercise.id === exerciseId);
  } catch {
    // Sem confirmação não há como presumir sucesso: o caminho é reverter.
    return false;
  }
}

// True se o servidor já está no estado pedido, e então a marcação na tela deve ficar como está.
async function isServerInState(
  cause: unknown,
  completed: boolean,
  workoutId: string,
  exerciseId: string,
): Promise<boolean> {
  if (!(cause instanceof ApiError)) return false;
  if (completed) return cause.statusCode === ALREADY_COMPLETED_STATUS;
  if (cause.statusCode !== NOT_FOUND_STATUS) return false;
  return isExerciseInWorkout(workoutId, exerciseId);
}

/**
 * Marcação otimista dos exercícios de uma ficha. `baselineIds` são os concluídos hoje vindos
 * do servidor. Cliques repetidos no mesmo exercício são ignorados enquanto ele está salvando.
 * `onWorkoutStale` recarrega a ficha quando o servidor mostra que ela ou o exercício mudou.
 */
export function useExerciseToggle(
  workoutId: string,
  baselineIds: ReadonlySet<string>,
  onWorkoutStale: () => void,
): ExerciseToggle {
  const [overrides, setOverrides] = useState<Overrides>({});
  const [savingIds, setSavingIds] = useState<ReadonlySet<string>>(new Set());
  // Trava síncrona: dois cliques antes do re-render não podem disparar duas requisições.
  const savingRef = useRef<Set<string>>(new Set());

  const completedIds = useMemo(() => {
    let ids: ReadonlySet<string> = new Set(baselineIds);
    for (const [exerciseId, completed] of Object.entries(overrides)) {
      ids = withId(ids, exerciseId, completed);
    }
    return ids;
  }, [baselineIds, overrides]);

  const persist = async (
    exerciseId: string,
    completed: boolean,
    previous: boolean,
    details: CompleteExerciseBody | undefined,
  ): Promise<boolean> => {
    try {
      await saveChange(workoutId, exerciseId, completed, details);
      return true;
    } catch (cause: unknown) {
      const isInState = await isServerInState(cause, completed, workoutId, exerciseId);
      if (isInState) return true;
      setOverrides((current) => ({ ...current, [exerciseId]: previous }));
      toast.error(SAVE_ERROR_TITLE, SAVE_ERROR_HINT);
      if (cause instanceof ApiError && cause.statusCode === NOT_FOUND_STATUS) {
        onWorkoutStale();
      }
      return false;
    } finally {
      savingRef.current.delete(exerciseId);
      setSavingIds((current) => withId(current, exerciseId, false));
    }
  };

  const toggle = (exerciseId: string, details?: CompleteExerciseBody): Promise<boolean> => {
    if (savingRef.current.has(exerciseId)) return Promise.resolve(false);
    const previous = completedIds.has(exerciseId);
    const next = !previous;
    savingRef.current.add(exerciseId);
    setSavingIds((current) => withId(current, exerciseId, true));
    setOverrides((current) => ({ ...current, [exerciseId]: next }));
    return persist(exerciseId, next, previous, details);
  };

  return { completedIds, savingIds, toggle };
}
