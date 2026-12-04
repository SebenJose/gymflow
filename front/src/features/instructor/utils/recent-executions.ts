import type { Completion, Session, Workout } from '@/features/workouts';
import { ACADEMY_TIME_ZONE, toAcademyDay } from '@/lib/academy-time';
import { formatLastWorkoutDay } from './workout-sequence';

/** Quantas execuções a seção mostra. */
export const RECENT_EXECUTIONS_LIMIT = 5;

const TIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: ACADEMY_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});

export type RecentExecution = {
  id: string;
  // "Hoje, 07:42", "Ontem" ou "Seg, 24/11".
  when: string;
  title: string;
  // "3 de 8 exercícios · em andamento · Supino: carga leve".
  detail: string;
  isFinished: boolean;
};

type SessionLike = Pick<Session, 'id' | 'workoutId' | 'workoutName' | 'status' | 'startedAt'>;
type CompletionLike = Pick<
  Completion,
  'workoutId' | 'exerciseName' | 'notes' | 'completedOn' | 'completedAt'
>;

type ExecutionSources = {
  sessions: readonly SessionLike[];
  completions: readonly CompletionLike[];
  workouts: readonly (Pick<Workout, 'id'> & { exercises: readonly unknown[] })[];
};

function whenLabel(startedAt: string, today: string): string {
  const day = formatLastWorkoutDay(startedAt, today, false);
  return day === 'Hoje' ? `Hoje, ${TIME_FORMATTER.format(new Date(startedAt))}` : day;
}

/** Exercícios concluídos da ficha no dia da sessão (a conclusão não guarda a sessão). */
function completionsOf(
  session: SessionLike,
  completions: readonly CompletionLike[],
): CompletionLike[] {
  const day = toAcademyDay(new Date(session.startedAt));
  return completions.filter(
    (completion) => completion.workoutId === session.workoutId && completion.completedOn === day,
  );
}

function describe(
  session: SessionLike,
  done: readonly CompletionLike[],
  total: number | undefined,
): string {
  const parts = [
    total === undefined ? `${done.length} exercícios` : `${done.length} de ${total} exercícios`,
  ];
  if (session.status !== 'finished') parts.push('em andamento');
  // Comentário mais recente do dia, se houver.
  const noted = done
    .filter((completion) => completion.notes !== null)
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .at(0);
  if (noted?.notes) parts.push(`${noted.exerciseName}: ${noted.notes}`);
  return parts.join(' · ');
}

/**
 * Últimas sessões de treino do aluno, da mais recente para a mais antiga, com quantos exercícios
 * da ficha ele concluiu naquele dia e o último comentário que deixou.
 */
export function recentExecutions(
  { sessions, completions, workouts }: ExecutionSources,
  today: string,
): RecentExecution[] {
  const exerciseCount = new Map(workouts.map((workout) => [workout.id, workout.exercises.length]));
  return [...sessions]
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, RECENT_EXECUTIONS_LIMIT)
    .map((session) => {
      const total = session.workoutId === null ? undefined : exerciseCount.get(session.workoutId);
      return {
        id: session.id,
        when: whenLabel(session.startedAt, today),
        title: session.workoutName,
        detail: describe(session, completionsOf(session, completions), total),
        isFinished: session.status === 'finished',
      };
    });
}
