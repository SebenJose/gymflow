import { Dumbbell } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { LinkButton } from '@/components/ui/link-button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Completion, Session, Workout } from '@/features/workouts';
import type { UseAsyncResult } from '@/lib/use-async';
import { pickTodayWorkout } from '../utils/today-workout';
import { TodayWorkoutSummary } from './today-workout-summary';

type TodayWorkoutCardProps = {
  today: string | null;
  workouts: UseAsyncResult<Workout[]>;
  monthCompletions: UseAsyncResult<Completion[]>;
  // Opcional para o card: se falhar, ele aparece sem o selo "Em andamento".
  openSession: UseAsyncResult<Session | null>;
};

// Depende de duas fontes: só mostra progresso quando as conclusões de hoje chegaram.
export function TodayWorkoutCard({
  today,
  workouts,
  monthCompletions,
  openSession,
}: TodayWorkoutCardProps): ReactElement {
  const error = workouts.error ?? monthCompletions.error;

  const retry = (): void => {
    workouts.reload();
    monthCompletions.reload();
  };

  if (error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar o treino de hoje" onRetry={retry} />
      </Card>
    );
  }

  if (today === null || workouts.isLoading || monthCompletions.isLoading || openSession.isLoading) {
    return (
      <Card>
        <div role="status" className="flex flex-col gap-4">
          <span className="sr-only">Carregando o treino de hoje</span>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-2 w-full" />
        </div>
      </Card>
    );
  }

  const todayCompletions = (monthCompletions.data ?? []).filter(
    (completion) => completion.completedOn === today,
  );
  const openWorkoutId = openSession.data?.workoutId ?? null;
  const summary = pickTodayWorkout(workouts.data ?? [], todayCompletions, openWorkoutId);

  if (summary === undefined) {
    return (
      <Card>
        <EmptyState
          icon={Dumbbell}
          title="Nenhuma ficha para hoje"
          description="Seu instrutor ainda não montou uma ficha para você."
          action={
            <LinkButton href="/aulas" variant="primary">
              Ver aulas
            </LinkButton>
          }
        />
      </Card>
    );
  }

  return (
    <Card>
      <TodayWorkoutSummary summary={summary} />
    </Card>
  );
}
