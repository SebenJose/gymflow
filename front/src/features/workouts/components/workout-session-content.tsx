'use client';

import { Dumbbell } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useWorkoutSession } from '../hooks/use-workout-session';
import { getWorkoutProgress } from '../utils/progress';
import { ExerciseRow } from './exercise-row';
import { NextExerciseButton } from './next-exercise-button';
import { WorkoutDetailSkeleton } from './workout-detail-skeleton';
import { WorkoutHeader } from './workout-header';
import { WorkoutNotFound } from './workout-not-found';

const NOT_FOUND_STATUS = 404;

type WorkoutSessionContentProps = {
  workoutId: string;
};

// Execução da ficha: marcar um exercício registra a conclusão de hoje.
export function WorkoutSessionContent({ workoutId }: WorkoutSessionContentProps): ReactElement {
  const session = useWorkoutSession(workoutId);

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
  const nextExercise = workout.exercises.find((exercise) => !session.completedIds.has(exercise.id));

  return (
    <div className="flex flex-col gap-6">
      <WorkoutHeader workout={workout} progress={progress} />
      <section aria-label="Exercícios">
        {workout.exercises.length === 0 ? (
          <Card>
            <EmptyState
              icon={Dumbbell}
              title="Ficha sem exercícios"
              description="Seu instrutor ainda não adicionou exercícios a esta ficha."
            />
          </Card>
        ) : (
          <ol className="flex flex-col gap-3">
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
                onToggle={() => session.toggle(exercise.id)}
              />
            ))}
          </ol>
        )}
      </section>
      {nextExercise === undefined ? (
        <p role="status" className="text-center text-sm font-semibold text-success">
          Treino concluído
        </p>
      ) : (
        <NextExerciseButton
          exerciseName={nextExercise.name}
          isDisabled={session.savingIds.size > 0}
          onClick={() => session.toggle(nextExercise.id)}
        />
      )}
    </div>
  );
}
