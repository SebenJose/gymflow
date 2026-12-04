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
  status: ExecutionStatus;
};

// Sessão aberta de um dia anterior: o aluno saiu sem finalizar.
export type ExecutionStatus = 'finished' | 'open' | 'abandoned';

type SessionLike = Pick<
  Session,
  'id' | 'workoutId' | 'workoutName' | 'status' | 'startedAt' | 'finishedAt'
>;
type CompletionLike = Pick<
  Completion,
  'workoutId' | 'workoutName' | 'exerciseId' | 'exerciseName' | 'notes' | 'completedAt'
>;

type ExecutionSources = {
  sessions: readonly SessionLike[];
  completions: readonly CompletionLike[];
  workouts: readonly (Pick<Workout, 'id'> & { exercises: readonly { id: string }[] })[];
};

function whenLabel(startedAt: string, today: string): string {
  const day = formatLastWorkoutDay(startedAt, today, false);
  return day === 'Hoje' ? `Hoje, ${TIME_FORMATTER.format(new Date(startedAt))}` : day;
}

/**
 * Exercícios concluídos durante a sessão (a conclusão não guarda a sessão): mesma ficha, entre o
 * início e o fim dela. Sem a ficha, conta todos; com ela, só os exercícios que ela ainda tem.
 */
function completionsOf(
  session: SessionLike,
  completions: readonly CompletionLike[],
  exerciseIds: ReadonlySet<string> | undefined,
): CompletionLike[] {
  const start = Date.parse(session.startedAt);
  const end = session.finishedAt === null ? Infinity : Date.parse(session.finishedAt);
  // Sessão nunca finalizada não tem fim: vale só o dia em que começou.
  const day = toAcademyDay(new Date(session.startedAt));
  return completions.filter((completion) => {
    const at = Date.parse(completion.completedAt);
    if (at < start || at > end || toAcademyDay(new Date(at)) !== day) return false;
    // Ficha excluída: sem id dos dois lados, o nome separa uma ficha da outra.
    const isSameWorkout =
      completion.workoutId === session.workoutId &&
      (session.workoutId !== null || completion.workoutName === session.workoutName);
    if (!isSameWorkout) return false;
    return exerciseIds === undefined || exerciseIds.has(completion.exerciseId ?? '');
  });
}

function statusOf(session: SessionLike, today: string): ExecutionStatus {
  if (session.status === 'finished') return 'finished';
  return toAcademyDay(new Date(session.startedAt)) === today ? 'open' : 'abandoned';
}

const STATUS_TEXT: Record<ExecutionStatus, string | undefined> = {
  finished: undefined,
  open: 'em andamento',
  abandoned: 'não finalizado',
};

function describe(
  status: ExecutionStatus,
  done: readonly CompletionLike[],
  total: number | undefined,
): string {
  // Um exercício concluído duas vezes na sessão conta uma vez.
  const count = new Set(done.map((completion) => completion.exerciseId ?? completion.completedAt))
    .size;
  const parts = [total === undefined ? `${count} exercícios` : `${count} de ${total} exercícios`];
  const text = STATUS_TEXT[status];
  if (text !== undefined) parts.push(text);
  // Comentário mais recente da sessão, se houver.
  const noted = done
    .filter((completion) => completion.notes !== null)
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .at(0);
  if (noted?.notes) parts.push(`${noted.exerciseName}: ${noted.notes}`);
  return parts.join(' · ');
}

/**
 * Últimas sessões de treino do aluno, da mais recente para a mais antiga, com quantos exercícios
 * da ficha ele concluiu nela e o último comentário que deixou.
 */
export function recentExecutions(
  { sessions, completions, workouts }: ExecutionSources,
  today: string,
): RecentExecution[] {
  const exercisesOf = new Map(
    workouts.map((workout) => [workout.id, new Set(workout.exercises.map(({ id }) => id))]),
  );
  return [...sessions]
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, RECENT_EXECUTIONS_LIMIT)
    .map((session) => {
      const exerciseIds =
        session.workoutId === null ? undefined : exercisesOf.get(session.workoutId);
      const status = statusOf(session, today);
      const done = completionsOf(session, completions, exerciseIds);
      return {
        id: session.id,
        when: whenLabel(session.startedAt, today),
        title: session.workoutName,
        detail: describe(status, done, exerciseIds?.size),
        status,
      };
    });
}
