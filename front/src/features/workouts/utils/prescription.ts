import type { Exercise } from '../schemas/workout-schema';

const LOAD_LOCALE = 'pt-BR';
const LOAD_MAX_FRACTION_DIGITS = 2;

// "4 × 10 · 40 kg · descanso 90s". Só mostra o que a ficha tem: carga e descanso podem ser nulos.
export function describePrescription(exercise: Exercise): string {
  const parts = [`${exercise.sets} × ${exercise.reps}`];
  if (exercise.loadKg !== null) {
    const load = exercise.loadKg.toLocaleString(LOAD_LOCALE, {
      maximumFractionDigits: LOAD_MAX_FRACTION_DIGITS,
    });
    parts.push(`${load} kg`);
  }
  if (exercise.restSeconds !== null) parts.push(`descanso ${exercise.restSeconds}s`);
  return parts.join(' · ');
}
