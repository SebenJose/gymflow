'use client';

import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { FormProvider } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { useCompleteExerciseForm } from '../hooks/use-complete-exercise-form';
import type { Exercise } from '../schemas/workout-schema';
import type { CompleteExerciseBody } from '../utils/complete-exercise-payload';
import { describePrescription } from '../utils/prescription';
import { CompletedSetFields } from './completed-set-fields';

type CurrentExercisePanelProps = {
  exercise: Exercise;
  // Posição na ficha, a partir de 1, e total de exercícios: "Exercício 4 de 8".
  progress: { number: number; total: number };
  // Desabilitado enquanto algum exercício salva: o atual pode mudar quando o salvamento terminar.
  isDisabled: boolean;
  onComplete: (details: CompleteExerciseBody) => void;
};

// Próximo exercício pendente, como no protótipo: séries feitas e um comentário para o instrutor.
export function CurrentExercisePanel({
  exercise,
  progress,
  isDisabled,
  onComplete,
}: CurrentExercisePanelProps): ReactElement {
  const { form, onSubmit } = useCompleteExerciseForm(exercise, onComplete);
  const notesError = form.formState.errors.notes?.message;

  return (
    <Card>
      <FormProvider {...form}>
        <form
          onSubmit={(event) => void onSubmit(event)}
          aria-labelledby="current-exercise-title"
          className="flex flex-col gap-5"
          noValidate
        >
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              Exercício {progress.number} de {progress.total}
            </p>
            <h2 id="current-exercise-title" className="text-lg font-semibold text-foreground">
              {exercise.name}
            </h2>
            <p className="text-sm text-muted">{describePrescription(exercise)}</p>
          </div>
          <CompletedSetFields setCount={exercise.sets} />
          <Field label="Comentário para o instrutor (opcional)" error={notesError}>
            {(controlProps) => (
              <Textarea
                {...controlProps}
                {...form.register('notes')}
                rows={2}
                placeholder="Ex.: carga leve, dá para subir"
              />
            )}
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={isDisabled}>
            <Check aria-hidden="true" className="size-4" />
            Concluir exercício
          </Button>
        </form>
      </FormProvider>
    </Card>
  );
}
