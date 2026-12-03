import type { Workout } from '@/features/workouts';
import type { ExerciseFormValues } from '../schemas/workout-form-schema';
import { isSameExercise, type WorkoutBaseline } from './workout-changes';
import {
  exerciseToPayload,
  toExercisePayload,
  workoutToPayload,
  type ExercisePayload,
} from './workout-payload';

type ReconcileInput = {
  baseline: WorkoutBaseline;
  server: Workout;
  // Cópia local das linhas: a reconciliação ajusta os ids antes do diff.
  rows: ExerciseFormValues[];
  onExerciseIdChange: (index: number, exerciseId: string | undefined) => void;
};

// Acha o exercício do servidor que pode ser a criação não confirmada: sem id na base e igual
// ao payload tentado. Exercício desconhecido sem criação pendente correspondente é ignorado.
function findUnconfirmedCreate(
  pending: ExercisePayload,
  baseline: WorkoutBaseline,
  serverPayloads: Map<string, ExercisePayload>,
): string | undefined {
  for (const [id, payload] of serverPayloads) {
    if (!baseline.exercises.has(id) && isSameExercise(payload, pending)) return id;
  }
  return undefined;
}

// A base passa a ser o estado do servidor. Assim um PATCH cuja resposta se perdeu, mas que foi
// gravado, não é reenviado; um DELETE perdido já aparece como ausente e não gera 404 eterno.
export function reconcileWithServer({
  baseline,
  server,
  rows,
  onExerciseIdChange,
}: ReconcileInput): void {
  const serverPayloads = new Map<string, ExercisePayload>(
    server.exercises.map((exercise): [string, ExercisePayload] => [
      exercise.id,
      exerciseToPayload(exercise),
    ]),
  );
  const next = new Map<string, ExercisePayload>();
  for (const [id, payload] of serverPayloads) {
    if (baseline.exercises.has(id)) next.set(id, payload);
  }

  const pending = baseline.pendingCreate;
  if (pending !== undefined) {
    const adoptedId = findUnconfirmedCreate(pending, baseline, serverPayloads);
    if (adoptedId !== undefined) {
      next.set(adoptedId, pending);
      // Sem linha correspondente (a usuária a removeu), o órfão cai na exclusão do diff.
      const row = rows.find(
        (candidate) =>
          candidate.exerciseId === undefined &&
          isSameExercise(toExercisePayload(candidate), pending),
      );
      if (row !== undefined) {
        row.exerciseId = adoptedId;
        onExerciseIdChange(rows.indexOf(row), adoptedId);
      }
    }
  }

  // Linha com id que não existe mais no servidor vira criação; o usuário mantém o que digitou.
  rows.forEach((row, index) => {
    if (row.exerciseId !== undefined && !serverPayloads.has(row.exerciseId)) {
      row.exerciseId = undefined;
      onExerciseIdChange(index, undefined);
    }
  });

  baseline.workout = workoutToPayload(server);
  baseline.exercises = next;
  baseline.order = server.exercises.map((exercise) => exercise.id);
  baseline.pendingCreate = undefined;
}
