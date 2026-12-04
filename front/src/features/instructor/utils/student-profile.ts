import { WORKOUT_GOAL_LABELS, type Workout } from '@/features/workouts';

/** Idade completa em `today` (`YYYY-MM-DD`) de quem nasceu em `birthDate` (`YYYY-MM-DD`). */
export function ageOn(birthDate: string, today: string): number {
  const [birthYear = 0, birthMonthDay = ''] = [Number(birthDate.slice(0, 4)), birthDate.slice(5)];
  const [year, monthDay] = [Number(today.slice(0, 4)), today.slice(5)];
  return year - birthYear - (monthDay < birthMonthDay ? 1 : 0);
}

/** "15/10" a partir de `YYYY-MM-DD` ("15/01/2027" fora do ano de `today`); sem data, um traço. */
export function formatShortDay(day: string | undefined, today: string): string {
  if (day === undefined) return '—';
  const dayMonth = `${day.slice(8, 10)}/${day.slice(5, 7)}`;
  return day.slice(0, 4) === today.slice(0, 4) ? dayMonth : `${dayMonth}/${day.slice(0, 4)}`;
}

/**
 * Objetivo do aluno, tirado da primeira ficha da sequência que tiver um ("hipertrofia"): o
 * cadastro do aluno não guarda objetivo, quem o define é o instrutor na ficha.
 */
export function studentObjective(workouts: readonly Pick<Workout, 'goal'>[]): string | undefined {
  const goal = workouts.find((workout) => workout.goal !== null)?.goal;
  return goal === undefined || goal === null ? undefined : WORKOUT_GOAL_LABELS[goal].toLowerCase();
}

/** "Anual · 29 anos · objetivo: hipertrofia"; omite o que o aluno não tiver. */
export function describeStudentProfile(
  student: { planName: string | null; birthDate: string | null },
  objective: string | undefined,
  today: string,
): string {
  const parts = [student.planName ?? 'Sem plano'];
  if (student.birthDate !== null) parts.push(`${ageOn(student.birthDate, today)} anos`);
  if (objective !== undefined) parts.push(`objetivo: ${objective}`);
  return parts.join(' · ');
}

/** "1 treino", "12 treinos". */
export function formatWorkoutCount(count: number): string {
  return `${count} ${count === 1 ? 'treino' : 'treinos'}`;
}
