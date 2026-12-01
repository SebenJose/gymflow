import type { Completion } from '@/features/workouts';
import type { AttendedClass } from '../schemas/attendance-schema';
import { formatActivityTime } from './academy-time';

export type ActivityKind = 'workout' | 'class';

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  title: string;
  subtitle: string;
  when: string;
};

type WorkoutDay = {
  key: string;
  workoutName: string;
  count: number;
  latestAt: string;
};

export const RECENT_ACTIVITY_LIMIT = 10;

function attendanceLabel(attended: boolean | null): string {
  if (attended === true) return 'Presença confirmada';
  if (attended === false) return 'Falta';
  return 'Sem registro';
}

// Exercícios do mesmo treino no mesmo dia viram uma única atividade.
function groupWorkoutDays(completions: Completion[]): WorkoutDay[] {
  const days = new Map<string, WorkoutDay>();
  for (const completion of completions) {
    const key = `${completion.completedOn}|${completion.workoutId ?? completion.workoutName}`;
    const current = days.get(key);
    const isLater =
      current !== undefined && Date.parse(current.latestAt) >= Date.parse(completion.completedAt);
    days.set(key, {
      key,
      workoutName: completion.workoutName,
      count: (current?.count ?? 0) + 1,
      latestAt: isLater && current !== undefined ? current.latestAt : completion.completedAt,
    });
  }
  return Array.from(days.values());
}

function toWorkoutItem(day: WorkoutDay, today: string): ActivityItem {
  const exerciseLabel = day.count === 1 ? 'exercício concluído' : 'exercícios concluídos';
  return {
    id: `workout-${day.key}`,
    kind: 'workout',
    title: day.workoutName,
    subtitle: `${day.count} ${exerciseLabel}`,
    when: formatActivityTime(day.latestAt, today),
  };
}

function toClassItem(attended: AttendedClass, today: string): ActivityItem {
  return {
    id: `class-${attended.id}`,
    kind: 'class',
    title: `Aula de ${attended.class.name}`,
    subtitle: `${attended.class.instructor?.name ?? 'Sem instrutor'} · ${attendanceLabel(attended.attended)}`,
    when: formatActivityTime(attended.class.startsAt, today),
  };
}

/**
 * Junta treinos e aulas, mais recentes primeiro. A API só devolve aulas já iniciadas, então
 * inscrições futuras não aparecem aqui: não são atividade realizada.
 */
export function buildRecentActivity(
  classes: AttendedClass[],
  completions: Completion[],
  today: string,
): ActivityItem[] {
  const workoutItems = groupWorkoutDays(completions).map((day) => ({
    item: toWorkoutItem(day, today),
    at: day.latestAt,
  }));
  const classItems = classes.map((attended) => ({
    item: toClassItem(attended, today),
    at: attended.class.startsAt,
  }));
  return [...workoutItems, ...classItems]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, RECENT_ACTIVITY_LIMIT)
    .map((entry) => entry.item);
}
