import { formatClassPlace } from '@/features/classes';
import type { Completion, Session } from '@/features/workouts';
import type { AttendedClass } from '../schemas/attendance-schema';
import { formatActivityTime } from './academy-time';
import { describeSessionDays, workoutDayKey } from './session-days';

export type ActivityKind = 'workout' | 'class';

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  title: string;
  subtitle: string;
  when: string;
};

type StudentNote = { exerciseName: string; text: string };

type WorkoutDay = {
  key: string;
  workoutName: string;
  count: number;
  latestAt: string;
  // Comentário mais recente do aluno no treino do dia, se houver.
  note: StudentNote | undefined;
  noteAt: string | undefined;
};

export type ActivitySources = {
  classes: AttendedClass[];
  completions: Completion[];
  sessions: Session[];
};

export const RECENT_ACTIVITY_LIMIT = 10;

function attendanceLabel(attended: boolean | null): string {
  if (attended === true) return 'Presença confirmada';
  if (attended === false) return 'Falta';
  return 'Sem registro';
}

function latestNote(
  current: WorkoutDay | undefined,
  completion: Completion,
): Pick<WorkoutDay, 'note' | 'noteAt'> {
  const keep = { note: current?.note, noteAt: current?.noteAt };
  if (completion.notes === null) return keep;
  if (keep.noteAt !== undefined && Date.parse(keep.noteAt) >= Date.parse(completion.completedAt)) {
    return keep;
  }
  return {
    note: { exerciseName: completion.exerciseName, text: completion.notes },
    noteAt: completion.completedAt,
  };
}

// Exercícios do mesmo treino no mesmo dia viram uma única atividade.
function groupWorkoutDays(completions: Completion[]): WorkoutDay[] {
  const days = new Map<string, WorkoutDay>();
  for (const completion of completions) {
    const key = workoutDayKey(completion.completedOn, completion.workoutId, completion.workoutName);
    const current = days.get(key);
    const isLater =
      current !== undefined && Date.parse(current.latestAt) >= Date.parse(completion.completedAt);
    days.set(key, {
      key,
      workoutName: completion.workoutName,
      count: (current?.count ?? 0) + 1,
      latestAt: isLater && current !== undefined ? current.latestAt : completion.completedAt,
      ...latestNote(current, completion),
    });
  }
  return Array.from(days.values());
}

function toWorkoutItem(
  day: WorkoutDay,
  sessionLabel: string | undefined,
  today: string,
): ActivityItem {
  const exerciseLabel = day.count === 1 ? 'exercício concluído' : 'exercícios concluídos';
  return {
    id: `workout-${day.key}`,
    kind: 'workout',
    title: day.workoutName,
    subtitle: [
      `${day.count} ${exerciseLabel}`,
      sessionLabel ?? null,
      day.note === undefined ? null : `${day.note.exerciseName}: “${day.note.text}”`,
    ]
      .filter((part) => part !== null)
      .join(' · '),
    when: formatActivityTime(day.latestAt, today),
  };
}

function toClassItem(attended: AttendedClass, today: string): ActivityItem {
  return {
    id: `class-${attended.id}`,
    kind: 'class',
    title: `Aula de ${attended.class.name}`,
    subtitle: `${formatClassPlace(attended.class)} · ${attendanceLabel(attended.attended)}`,
    when: formatActivityTime(attended.class.startsAt, today),
  };
}

/**
 * Junta treinos e aulas, mais recentes primeiro. A API só devolve aulas já iniciadas, então
 * inscrições futuras não aparecem aqui: não são atividade realizada. O tempo de treino entra
 * no dia que tem exercícios concluídos.
 */
export function buildRecentActivity(
  { classes, completions, sessions }: ActivitySources,
  today: string,
): ActivityItem[] {
  const sessionLabels = describeSessionDays(sessions);
  const workoutItems = groupWorkoutDays(completions).map((day) => ({
    item: toWorkoutItem(day, sessionLabels.get(day.key), today),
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
