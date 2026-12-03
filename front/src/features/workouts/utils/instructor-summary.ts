import { toAcademyDay } from '@/lib/academy-time';
import type { Workout } from '../schemas/workout-schema';

export type InstructorSummary = {
  instructorName: string;
  // Dia (AAAA-MM-DD) da alteração mais recente nas fichas.
  lastUpdatedOn: string;
};

/**
 * O instrutor da ficha alterada por último e o dia dessa alteração. Sem ficha com instrutor
 * (ex.: instrutor removido), undefined: a faixa não aparece.
 */
export function summarizeInstructor(workouts: readonly Workout[]): InstructorSummary | undefined {
  const latest = [...workouts]
    .filter((workout) => workout.instructor !== null)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .at(0);
  if (latest === undefined || latest.instructor === null) return undefined;
  return {
    instructorName: latest.instructor.name,
    lastUpdatedOn: toAcademyDay(new Date(latest.updatedAt)),
  };
}
