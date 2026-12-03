'use client';

import { Dumbbell } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useBreadcrumbTrail } from '@/components/layout/use-breadcrumb-trail';
import { toast } from '@/stores/toast-store';
import { useTrainingSession } from '../hooks/use-training-session';
import { useWorkoutSession } from '../hooks/use-workout-session';
import type { CompleteExerciseBody } from '../utils/complete-exercise-payload';
import { describeRemaining } from '../utils/completion-toast';
import { getWorkoutProgress } from '../utils/progress';
import { CurrentExercisePanel } from './current-exercise-panel';
import { ExerciseListCard } from './exercise-list-card';
import { ExerciseRow } from './exercise-row';
import { SessionControls } from './session-controls';
import { WorkoutDetailSkeleton } from './workout-detail-skeleton';
import { WorkoutHeader } from './workout-header';
import { WorkoutNotFound } from './workout-not-found';

const NOT_FOUND_STATUS = 404;

type WorkoutSessionContentProps = {
  workoutId: string;
};

// Execução da ficha: o checkbox conclui com o que a ficha prescreve; o painel do exercício atual
// marca as séries feitas, controla o descanso e aceita um comentário.
export function WorkoutSessionContent({ workoutId }: WorkoutSessionContentProps): ReactElement {
  const session = useWorkoutSession(workoutId);
  const training = useTrainingSession(workoutId);
  useBreadcrumbTrail(
    session.workout === undefined
      ? undefined
      : [{ label: 'Meus treinos', href: '/treinos' }, { label: session.workout.name }],
  );

  if (session.error?.statusCode === NOT_FOUND_STATUS) return <WorkoutNotFound />;
  if (session.error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar esta ficha" onRetry={session.reload} />
      </Card>
    );
  }
  // Enquanto as conclusões de hoje não chegam, nada da ficha é clicável: senão o 0% seria falso.
  if (session.isLoading || session.workout === undefined) return <WorkoutDetailSkeleton />;

  const { workout } = session;
  const progress = getWorkoutProgress(workout.exercises, (id) => session.completedIds.has(id));
  const nextIndex = workout.exercises.findIndex(
    (exercise) => !session.completedIds.has(exercise.id),
  );
  const nextExercise = workout.exercises[nextIndex];

  const completeNext = (details: CompleteExerciseBody): void => {
    if (nextExercise === undefined) return;
    const remaining = progress.total - progress.completed - 1;
    void session.toggle(nextExercise.id, details).then((isSaved) => {
      if (isSaved) toast.success(`${nextExercise.name} concluído`, describeRemaining(remaining));
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <WorkoutHeader
        workout={workout}
        isDone={progress.total > 0 && progress.completed === progress.total}
        actions={<SessionControls workoutId={workout.id} training={training} />}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        {workout.exercises.length === 0 ? (
          <Card>
            <EmptyState
              icon={Dumbbell}
              title="Ficha sem exercícios"
              description="Seu instrutor ainda não adicionou exercícios a esta ficha."
            />
          </Card>
        ) : (
          <ExerciseListCard progress={progress}>
            {workout.exercises.map((exercise, index) => (
              <ExerciseRow
                key={exercise.id}
                exercise={exercise}
                number={index + 1}
                state={{
                  isCompleted: session.completedIds.has(exercise.id),
                  isSaving: session.savingIds.has(exercise.id),
                  isNext: exercise.id === nextExercise?.id,
                }}
                onToggle={() => void session.toggle(exercise.id)}
              />
            ))}
          </ExerciseListCard>
        )}
        {nextExercise === undefined ? null : (
          <CurrentExercisePanel
            key={nextExercise.id}
            exercise={nextExercise}
            progress={{ number: nextIndex + 1, total: workout.exercises.length }}
            isDisabled={session.savingIds.size > 0}
            onComplete={completeNext}
          />
        )}
      </div>
    </div>
  );
}
