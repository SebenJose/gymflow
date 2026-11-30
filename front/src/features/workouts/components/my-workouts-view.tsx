'use client';

import { Dumbbell } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useMyWorkouts } from '../hooks/use-my-workouts';
import { useTodayCompletions } from '../hooks/use-today-completions';
import { getCompletedExerciseIds } from '../utils/progress';
import { WorkoutCardsSkeleton } from './workout-cards-skeleton';
import { WorkoutList } from './workout-list';

const SCHEDULE_LINK_CLASSES =
  'inline-flex h-10 items-center justify-center rounded-[10px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90';

// Lista de fichas do aluno, com o progresso de hoje de cada uma.
export function MyWorkoutsView(): ReactElement {
  const workouts = useMyWorkouts();
  const completions = useTodayCompletions();
  const error = workouts.error ?? completions.error;
  const isLoading = workouts.isLoading || completions.isLoading;
  const list = workouts.data ?? [];
  const completedIds = getCompletedExerciseIds(completions.data ?? []);

  const reloadAll = (): void => {
    workouts.reload();
    completions.reload();
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground md:text-[32px]">Meus treinos</h1>
        <p className="text-sm text-muted">
          Fichas montadas pelo seu instrutor. Toque em uma para começar.
        </p>
      </header>
      {error !== undefined ? (
        <Card>
          <ErrorState message="Não foi possível carregar suas fichas" onRetry={reloadAll} />
        </Card>
      ) : null}
      {error === undefined && isLoading ? <WorkoutCardsSkeleton /> : null}
      {error === undefined && !isLoading && list.length === 0 ? (
        <Card>
          <EmptyState
            icon={Dumbbell}
            title="Nenhuma ficha ainda"
            description="Seu instrutor ainda não montou uma ficha para você. Enquanto isso, veja as aulas da academia."
            action={
              <Link href="/aulas" className={SCHEDULE_LINK_CLASSES}>
                Ver aulas
              </Link>
            }
          />
        </Card>
      ) : null}
      {error === undefined && !isLoading && list.length > 0 ? (
        <WorkoutList workouts={list} completedIds={completedIds} />
      ) : null}
    </div>
  );
}
