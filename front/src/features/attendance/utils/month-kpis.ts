import type { Completion } from '@/features/workouts';
import { toAcademyDay } from '@/lib/academy-time';
import type { AttendedClass } from '../schemas/attendance-schema';
import { formatMonthName, shiftIsoDay } from './period';

const MONTH_KEY_LENGTH = 7;

export type MonthKpis = {
  monthName: string;
  previousMonthName: string;
  // Dias com treino no mês atual e no anterior: vários exercícios no mesmo dia são um treino.
  trainingDays: number;
  previousTrainingDays: number;
  classesAttended: number;
  // Aula com mais presenças no mês; undefined sem nenhuma.
  favoriteClass: string | undefined;
  currentStreak: number;
  recordStreak: number;
  exercisesDone: number;
};

export type KpiSources = { completions: readonly Completion[]; classes: readonly AttendedClass[] };

function previousMonthKey(monthKey: string): string {
  return shiftIsoDay(`${monthKey}-01`, -1).slice(0, MONTH_KEY_LENGTH);
}

function attendedDay(attended: AttendedClass): string {
  return toAcademyDay(new Date(attended.class.startsAt));
}

function distinctDays(completions: readonly Completion[], monthKey: string): number {
  return new Set(
    completions
      .filter((completion) => completion.completedOn.startsWith(monthKey))
      .map((completion) => completion.completedOn),
  ).size;
}

// A mais frequente; no empate, a que aparece primeiro na lista.
function favoriteOf(names: readonly string[]): string | undefined {
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  let best: string | undefined;
  for (const [name, count] of counts) {
    if (best === undefined || count > (counts.get(best) ?? 0)) best = name;
  }
  return best;
}

/**
 * Sequência atual: dias seguidos com atividade (treino ou aula com presença) que terminam hoje,
 * ou ontem se hoje ainda não teve nada. Recorde: a maior sequência nos dias carregados.
 */
export function computeStreaks(
  activeDays: ReadonlySet<string>,
  today: string,
): { current: number; record: number } {
  const runFrom = (day: string): number => {
    let length = 0;
    for (let cursor = day; activeDays.has(cursor); cursor = shiftIsoDay(cursor, -1)) length += 1;
    return length;
  };
  const current = activeDays.has(today) ? runFrom(today) : runFrom(shiftIsoDay(today, -1));
  let record = 0;
  for (const day of activeDays) {
    // Só conta a partir do último dia de cada sequência.
    if (!activeDays.has(shiftIsoDay(day, 1))) record = Math.max(record, runFrom(day));
  }
  return { current, record };
}

export function buildMonthKpis({ completions, classes }: KpiSources, today: string): MonthKpis {
  const monthKey = today.slice(0, MONTH_KEY_LENGTH);
  const previousKey = previousMonthKey(monthKey);
  const present = classes.filter((attended) => attended.attended === true);
  const presentThisMonth = present.filter((attended) => attendedDay(attended).startsWith(monthKey));
  const activeDays = new Set([
    ...completions.map((completion) => completion.completedOn),
    ...present.map(attendedDay),
  ]);
  const streaks = computeStreaks(activeDays, today);

  return {
    monthName: formatMonthName(monthKey).toLowerCase(),
    previousMonthName: formatMonthName(previousKey).toLowerCase(),
    trainingDays: distinctDays(completions, monthKey),
    previousTrainingDays: distinctDays(completions, previousKey),
    classesAttended: presentThisMonth.length,
    favoriteClass: favoriteOf(presentThisMonth.map((attended) => attended.class.name)),
    currentStreak: streaks.current,
    recordStreak: streaks.record,
    exercisesDone: completions.filter((completion) => completion.completedOn.startsWith(monthKey))
      .length,
  };
}
