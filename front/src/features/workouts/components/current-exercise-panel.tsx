'use client';

import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { FormProvider } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCompleteExerciseForm } from '../hooks/use-complete-exercise-form';
import { useRestTimer } from '../hooks/use-rest-timer';
import type { Exercise } from '../schemas/workout-schema';
import type { CompleteExerciseBody } from '../utils/complete-exercise-payload';
import { CompletionNotesField } from './completion-notes-field';
import { PrescriptionStats } from './prescription-stats';
import { RestTimerCard } from './rest-timer-card';
import { SetChecklist } from './set-checklist';

type CurrentExercisePanelProps = {
  exercise: Exercise;
  // Posição na ficha, a partir de 1, e total de exercícios: "Exercício 4 de 8".
  progress: { number: number; total: number };
  // Desabilitado enquanto algum exercício salva: o atual pode mudar quando o salvamento terminar.
  isDisabled: boolean;
  onComplete: (details: CompleteExerciseBody) => void;
};

// Próximo exercício pendente, como no protótipo: o prescrito, as séries para marcar e o descanso.
export function CurrentExercisePanel({
  exercise,
  progress,
  isDisabled,
  onComplete,
}: CurrentExercisePanelProps): ReactElement {
  const { form, onSubmit } = useCompleteExerciseForm(exercise, onComplete);
  const rest = useRestTimer(exercise.restSeconds);

  return (
    <Card className="lg:sticky lg:top-6">
      <FormProvider {...form}>
        <form
          onSubmit={(event) => void onSubmit(event)}
          aria-labelledby="current-exercise-title"
          className="flex flex-col gap-5"
          noValidate
        >
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              Exercício {progress.number} de {progress.total}
            </p>
            <h2 id="current-exercise-title" className="text-2xl font-semibold text-foreground">
              {exercise.name}
            </h2>
            {exercise.notes === null ? null : (
              <p className="text-sm text-muted">Obs.: {exercise.notes}</p>
            )}
          </div>
          <PrescriptionStats exercise={exercise} />
          <SetChecklist setCount={exercise.sets} onSetDone={rest.start} />
          {exercise.restSeconds === null ? null : (
            <RestTimerCard restSeconds={exercise.restSeconds} timer={rest} />
          )}
          <CompletionNotesField />
          <Button type="submit" size="lg" className="w-full" disabled={isDisabled}>
            <Check aria-hidden="true" className="size-4" />
            Concluir exercício
          </Button>
        </form>
      </FormProvider>
    </Card>
  );
}
