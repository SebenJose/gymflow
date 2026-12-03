import { getWorkout } from '@/features/workouts';
import { ApiError } from '@/lib/api-error';
import type { ExerciseFormValues, WorkoutFormValues } from '../schemas/workout-form-schema';
import {
  addExercise,
  removeExercise,
  reorderExercises,
  updateExercise,
  updateWorkout,
} from '../services/workout-editor-service';
import { isSameOrder, nextExerciseOrder } from './exercise-order';
import { isSameExercise, isSameWorkout, type WorkoutBaseline } from './workout-changes';
import { reconcileWithServer } from './reconcile-with-server';
import {
  toExercisePayload,
  toWorkoutPayload,
  type ExercisePayload,
  type WorkoutPayload,
} from './workout-payload';

type ExerciseIdChange = (index: number, exerciseId: string | undefined) => void;

type SyncWorkoutChangesInput = {
  workoutId: string;
  baseline: WorkoutBaseline;
  values: WorkoutFormValues;
  // Mantém o formulário com o id de cada linha (criada agora ou adotada na reconciliação).
  onExerciseIdChange: ExerciseIdChange;
};

// Uma resposta 4xx é certeza de que nada foi gravado; falha de rede, timeout ou 5xx não é.
function isDefinitiveRejection(cause: unknown): boolean {
  return cause instanceof ApiError && cause.statusCode >= 400 && cause.statusCode < 500;
}

async function createExercise(
  workoutId: string,
  baseline: WorkoutBaseline,
  payload: ExercisePayload,
): Promise<string> {
  baseline.pendingCreate = payload;
  try {
    const created = await addExercise(workoutId, payload);
    baseline.pendingCreate = undefined;
    baseline.exercises.set(created.id, payload);
    baseline.order.push(created.id);
    return created.id;
  } catch (cause: unknown) {
    if (isDefinitiveRejection(cause)) baseline.pendingCreate = undefined;
    throw cause;
  }
}

type SendChangesInput = {
  workoutId: string;
  baseline: WorkoutBaseline;
  workout: WorkoutPayload;
  rows: ExerciseFormValues[];
  onExerciseIdChange: ExerciseIdChange;
};

// Ordem: ficha, depois criar/alterar, excluir e, por fim, a ordem dos exercícios. Assim a ficha nunca
// fica sem exercícios no meio do caminho, e a nova ordem já tem exatamente os exercícios que
// ficaram. Cada sucesso atualiza a base.
async function sendChanges({
  workoutId,
  baseline,
  workout,
  rows,
  onExerciseIdChange,
}: SendChangesInput): Promise<void> {
  if (!isSameWorkout(baseline.workout, workout)) {
    await updateWorkout(workoutId, workout);
    baseline.workout = workout;
  }

  const keptIds = new Set<string>();
  for (const [index, row] of rows.entries()) {
    const payload = toExercisePayload(row);
    const isNewRow = row.exerciseId === undefined;
    const exerciseId = row.exerciseId ?? (await createExercise(workoutId, baseline, payload));
    if (isNewRow) {
      row.exerciseId = exerciseId;
      onExerciseIdChange(index, exerciseId);
    }
    keptIds.add(exerciseId);
    const previous = baseline.exercises.get(exerciseId);
    if (previous === undefined || !isSameExercise(previous, payload)) {
      await updateExercise(workoutId, exerciseId, payload);
      baseline.exercises.set(exerciseId, payload);
    }
  }

  for (const exerciseId of [...baseline.exercises.keys()]) {
    if (keptIds.has(exerciseId)) continue;
    await removeExercise(workoutId, exerciseId);
    baseline.exercises.delete(exerciseId);
    baseline.order = baseline.order.filter((id) => id !== exerciseId);
  }

  const order = nextExerciseOrder([...keptIds], baseline.order);
  if (!isSameOrder(order, baseline.order)) {
    await reorderExercises(workoutId, order);
    baseline.order = order;
  }
}

// Falha em qualquer ponto marca a base para reconciliar no próximo envio. Se a leitura do servidor
// falhar, nada é enviado.
export async function syncWorkoutChanges({
  workoutId,
  baseline,
  values,
  onExerciseIdChange,
}: SyncWorkoutChangesInput): Promise<void> {
  const rows = values.exercises.map((row) => ({ ...row }));
  try {
    if (baseline.needsReconcile) {
      const server = await getWorkout(workoutId);
      reconcileWithServer({ baseline, server, rows, onExerciseIdChange });
    }
    await sendChanges({
      workoutId,
      baseline,
      workout: toWorkoutPayload(values),
      rows,
      onExerciseIdChange,
    });
    baseline.needsReconcile = false;
  } catch (cause: unknown) {
    baseline.needsReconcile = true;
    throw cause;
  }
}
