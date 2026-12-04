import { ACADEMY_TIME_ZONE, toAcademyDay } from '@/lib/academy-time';
import type { Student } from '../schemas/student-schema';

/** Ficha sem alteração há este tanto de dias conta como desatualizada. */
export const STALE_WORKOUT_DAYS = 30;
/** Aluno sem treinar há este tanto de dias aparece em alerta. */
export const INACTIVE_DAYS = 7;
/** Janela de `recentTrainingDays`, definida pela API. */
export const RECENT_WINDOW_DAYS = 30;

export const MS_PER_DAY = 86_400_000;
const TIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: ACADEMY_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// Dias de calendário da academia entre o instante e hoje (0 = hoje).
export function daysSince(instant: string, today: string): number {
  const day = toAcademyDay(new Date(instant));
  return Math.round(
    (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${day}T00:00:00Z`)) / MS_PER_DAY,
  );
}

export function hasStaleWorkouts(student: Student, today: string): boolean {
  return (
    student.workoutsUpdatedAt !== null &&
    daysSince(student.workoutsUpdatedAt, today) >= STALE_WORKOUT_DAYS
  );
}

// Quem nunca treinou também entra: é o aluno que o instrutor precisa chamar.
export function isInactive(student: Student, today: string): boolean {
  return student.lastTrainedAt === null || daysSince(student.lastTrainedAt, today) >= INACTIVE_DAYS;
}

export function trainedToday(student: Student, today: string): boolean {
  return student.lastTrainedAt !== null && daysSince(student.lastTrainedAt, today) === 0;
}

/** "Hoje, 07:42", "Ontem", "Há 9 dias" ou "Nunca treinou". */
export function formatLastTrained(lastTrainedAt: string | null, today: string): string {
  if (lastTrainedAt === null) return 'Nunca treinou';
  const days = daysSince(lastTrainedAt, today);
  if (days === 0) return `Hoje, ${TIME_FORMATTER.format(new Date(lastTrainedAt))}`;
  if (days === 1) return 'Ontem';
  return `Há ${days} dias`;
}

export function formatWorkoutCount(count: number): string {
  return `${count} ${count === 1 ? 'ficha' : 'fichas'}`;
}
