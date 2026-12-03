import type { Workout, WorkoutGoal } from '../schemas/workout-schema';

export const WORKOUT_GOAL_LABELS: Record<WorkoutGoal, string> = {
  hypertrophy: 'Hipertrofia',
  strength: 'Força',
  weight_loss: 'Emagrecimento',
  endurance: 'Resistência',
  conditioning: 'Condicionamento',
};

// "Treino A · Peito e tríceps", como no protótipo; sem foco, só o nome.
export function formatWorkoutTitle(workout: Pick<Workout, 'name' | 'focus'>): string {
  return workout.focus === null ? workout.name : `${workout.name} · ${workout.focus}`;
}

// "Hipertrofia · 2× por semana"; `null` quando a ficha não tem nenhum dos dois.
export function formatWorkoutPlan(
  workout: Pick<Workout, 'goal' | 'weeklyFrequency'>,
): string | null {
  const parts = [
    workout.goal === null ? null : WORKOUT_GOAL_LABELS[workout.goal],
    workout.weeklyFrequency === null ? null : `${workout.weeklyFrequency}× por semana`,
  ].filter((part) => part !== null);
  return parts.length === 0 ? null : parts.join(' · ');
}
