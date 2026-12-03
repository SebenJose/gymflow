'use client';

import { Dumbbell } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { LinkButton } from '@/components/ui/link-button';
import { PageHeader } from '@/components/ui/page-header';
import { useNextAssessmentOn } from '@/features/assessments';
import { useMyWorkoutsOverview } from '../hooks/use-my-workouts-overview';
import { summarizeInstructor } from '../utils/instructor-summary';
import { InstructorBanner } from './instructor-banner';
import { WorkoutCardsSkeleton } from './workout-cards-skeleton';
import { WorkoutList } from './workout-list';

// Lista de fichas do aluno: quem é o instrutor e, em cada ficha, a última vez que foi feita.
export function MyWorkoutsView(): ReactElement {
  const { today, workouts, completions, openSession } = useMyWorkoutsOverview();
  const nextAssessmentOn = useNextAssessmentOn();
  const error = workouts.error ?? completions.error;
  const isLoading =
    today === null || workouts.isLoading || completions.isLoading || openSession.isLoading;
  const list = workouts.data ?? [];
  const instructor = summarizeInstructor(list);

  const reloadAll = (): void => {
    workouts.reload();
    completions.reload();
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Meus treinos"
        subtitle="Fichas montadas pelo seu instrutor. Toque em uma para começar."
      />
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
              <LinkButton href="/aulas" variant="primary">
                Ver aulas
              </LinkButton>
            }
          />
        </Card>
      ) : null}
      {error === undefined && !isLoading && today !== null && list.length > 0 ? (
        <>
          {instructor === undefined ? null : (
            <InstructorBanner {...instructor} nextAssessmentOn={nextAssessmentOn} />
          )}
          <WorkoutList
            workouts={list}
            completions={completions.data ?? []}
            today={today}
            openWorkoutId={openSession.data?.workoutId ?? null}
          />
        </>
      ) : null}
    </div>
  );
}
