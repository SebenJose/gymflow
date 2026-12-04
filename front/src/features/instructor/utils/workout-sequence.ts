import { ACADEMY_TIME_ZONE } from '@/lib/academy-time';
import { daysSince, MS_PER_DAY, STALE_WORKOUT_DAYS } from './student-activity';

/** Até quantos dias para trás a tela busca treinos para o "último treino" de cada ficha. */
export const LAST_WORKOUT_WINDOW_DAYS = 90;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// Meio-dia UTC evita que o dia escape para o anterior ou o seguinte ao formatar.
const DAY_LABEL_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
});

const DAY_MONTH_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: ACADEMY_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
});

/** "24/11", no fuso da academia. */
export function formatDayMonth(instant: string): string {
  return DAY_MONTH_FORMATTER.format(new Date(instant));
}

/** Letra da ficha na sequência de treino: A, B, C…; depois do Z, o número da posição. */
export function workoutLetter(index: number): string {
  return ALPHABET.charAt(index) || String(index + 1);
}

/**
 * "Hoje", "Ontem" ou "Seg, 24/11" para o último treino de uma ficha. Sem treino na janela buscada:
 * "Nunca feito", a não ser que possa ter havido antes dela ({@link mayHaveOlderWorkout}).
 */
export function formatLastWorkoutDay(
  instant: string | undefined,
  today: string,
  mayHaveOlder: boolean,
): string {
  if (instant === undefined) {
    return mayHaveOlder ? `nenhum nos últimos ${LAST_WORKOUT_WINDOW_DAYS} dias` : 'Nunca feito';
  }
  const days = daysSince(instant, today);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Ontem';
  const day = new Date(Date.parse(`${today}T12:00:00Z`) - days * MS_PER_DAY);
  const label = DAY_LABEL_FORMATTER.format(day).replace('.', '');
  return `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
}

/**
 * Se a ficha pode ter treino anterior à janela buscada: o aluno já treinou e a ficha existe há
 * mais tempo que a janela. Ficha mais nova sem treino na janela nunca foi feita.
 */
export function mayHaveOlderWorkout(
  createdAt: string,
  today: string,
  hasEverTrained: boolean,
): boolean {
  return hasEverTrained && daysSince(createdAt, today) >= LAST_WORKOUT_WINDOW_DAYS;
}

/** Ficha sem alteração há {@link STALE_WORKOUT_DAYS} dias ou mais pede atualização. */
export function needsUpdate(updatedAt: string, today: string): boolean {
  return daysSince(updatedAt, today) >= STALE_WORKOUT_DAYS;
}

/** Último início de treino de cada ficha; a lista vem da mais recente para a mais antiga. */
export function lastStartByWorkout(
  sessions: readonly { workoutId: string | null; startedAt: string }[],
): Map<string, string> {
  const last = new Map<string, string>();
  for (const { workoutId, startedAt } of sessions) {
    if (workoutId !== null && !last.has(workoutId)) last.set(workoutId, startedAt);
  }
  return last;
}

/** Primeiro dia (`YYYY-MM-DD`) da janela de {@link LAST_WORKOUT_WINDOW_DAYS} dias até `today`. */
export function lastWorkoutWindowStart(today: string): string {
  const start = Date.parse(`${today}T12:00:00Z`) - (LAST_WORKOUT_WINDOW_DAYS - 1) * MS_PER_DAY;
  return new Date(start).toISOString().slice(0, 10);
}
