'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import {
  completeExerciseFormSchema,
  type CompleteExerciseFormValues,
} from '../schemas/complete-exercise-form-schema';
import type { Exercise } from '../schemas/workout-schema';
import {
  toCompleteExerciseBody,
  toCompleteExerciseDefaults,
  type CompleteExerciseBody,
} from '../utils/complete-exercise-payload';

export type UseCompleteExerciseFormResult = {
  form: UseFormReturn<CompleteExerciseFormValues>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
};

// Formulário do exercício atual. Quem usa remonta com `key={exercise.id}` ao trocar de exercício,
// para começar de novo com o que a ficha prescreve.
export function useCompleteExerciseForm(
  exercise: Exercise,
  onComplete: (details: CompleteExerciseBody) => void,
): UseCompleteExerciseFormResult {
  const form = useForm<CompleteExerciseFormValues>({
    resolver: zodResolver(completeExerciseFormSchema),
    defaultValues: toCompleteExerciseDefaults(exercise),
  });
  const onSubmit = form.handleSubmit((values) => onComplete(toCompleteExerciseBody(values)));
  return { form, onSubmit };
}
