import type { Workout } from '@/features/workouts';
import {
  exerciseToPayload,
  workoutToPayload,
  type ExercisePayload,
  type WorkoutPayload,
} from './workout-payload';

// Último estado conhecido no servidor. Usado para enviar só o que mudou e para saber o que excluir.
export type WorkoutBaseline = {
  workout: WorkoutPayload;
  exercises: Map<string, ExercisePayload>;
  // Ordem dos exercícios no servidor (ids), para só enviar a nova ordem quando ela mudar.
  order: string[];
  // Criação enviada cuja resposta não chegou (rede, timeout, 5xx): pode ou não ter sido gravada.
  pendingCreate: ExercisePayload | undefined;
  // Uma tentativa de salvamento falhou: antes do próximo envio, a base é reconciliada com o servidor.
  needsReconcile: boolean;
};

export function createBaseline(workout: Workout | undefined): WorkoutBaseline {
  if (workout === undefined) {
    return {
      workout: { name: '', notes: null, focus: null, goal: null, weeklyFrequency: null },
      exercises: new Map(),
      order: [],
      pendingCreate: undefined,
      needsReconcile: false,
    };
  }
  return {
    workout: workoutToPayload(workout),
    exercises: new Map(
      workout.exercises.map((exercise): [string, ExercisePayload] => [
        exercise.id,
        exerciseToPayload(exercise),
      ]),
    ),
    order: workout.exercises.map((exercise) => exercise.id),
    pendingCreate: undefined,
    needsReconcile: false,
  };
}

export function isSameWorkout(a: WorkoutPayload, b: WorkoutPayload): boolean {
  return (
    a.name === b.name &&
    a.notes === b.notes &&
    a.focus === b.focus &&
    a.goal === b.goal &&
    a.weeklyFrequency === b.weeklyFrequency
  );
}

export function isSameExercise(a: ExercisePayload, b: ExercisePayload): boolean {
  return (
    a.name === b.name &&
    a.sets === b.sets &&
    a.reps === b.reps &&
    a.loadKg === b.loadKg &&
    a.restSeconds === b.restSeconds &&
    a.notes === b.notes
  );
}
