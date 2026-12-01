import type { Completion } from '@/features/workouts';
import { formatMonthLabel, formatMonthName } from './period';

export type MonthBar = {
  key: string;
  label: string;
  name: string;
  value: number;
};

// Dias distintos com conclusão: vários exercícios no mesmo dia contam como um treino.
function countDistinctDays(completions: Completion[]): number {
  return new Set(completions.map((completion) => completion.completedOn)).size;
}

export function countTrainingDays(completions: Completion[]): number {
  return countDistinctDays(completions);
}

export function buildMonthBars(monthKeys: string[], completions: Completion[]): MonthBar[] {
  return monthKeys.map((key) => ({
    key,
    label: formatMonthLabel(key),
    name: formatMonthName(key),
    value: countDistinctDays(
      completions.filter((completion) => completion.completedOn.startsWith(key)),
    ),
  }));
}
