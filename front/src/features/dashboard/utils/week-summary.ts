import type { Completion } from '@/features/workouts';
import { countDaysBetween, getTrainedDays, weekStart } from './month-grid';

/** Dias com treino da segunda-feira até hoje. */
export function countTrainedDaysThisWeek(
  completions: readonly Completion[],
  today: string,
): number {
  return countDaysBetween(getTrainedDays(completions), weekStart(today), today);
}

/** Complemento do subtítulo do Início: "você treinou 3 vezes esta semana". */
export function describeWeek(trainedDays: number): string {
  if (trainedDays === 0) return 'você ainda não treinou esta semana';
  return `você treinou ${trainedDays} ${trainedDays === 1 ? 'vez' : 'vezes'} esta semana`;
}
