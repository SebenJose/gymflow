'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { toErrorMessage } from '@/lib/error-message';
import type { Submission } from '@/lib/submission';
import { toast } from '@/stores/toast-store';
import {
  workoutGoalFormSchema,
  type WorkoutGoalFormValues,
} from '../schemas/workout-goal-form-schema';
import { updateStudentWorkoutGoal } from '../services/instructor-service';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar a meta. Tente novamente.';

export type UseWorkoutGoalEditorResult = {
  form: UseFormReturn<WorkoutGoalFormValues>;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  submission: Submission;
  // Remove a meta atual (só aparece quando o aluno tem uma).
  remove: () => Promise<void>;
};

/** Diálogo "Meta do mês" do aluno. `onSaved` recarrega o resumo do aluno. */
export function useWorkoutGoalEditor(
  studentId: string,
  currentGoal: number | null,
  onSaved: () => void,
): UseWorkoutGoalEditorResult {
  const form = useForm<WorkoutGoalFormValues>({
    resolver: zodResolver(workoutGoalFormSchema),
    defaultValues: { goal: '' },
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  // Trava síncrona: dois cliques antes do render não gravam duas vezes nem fecham no meio.
  const isInFlight = useRef(false);

  const open = (): void => {
    form.reset({ goal: currentGoal === null ? '' : String(currentGoal) });
    setError(undefined);
    setIsOpen(true);
  };

  const close = (): void => {
    if (!isInFlight.current) setIsOpen(false);
  };

  const save = async (goal: number | null): Promise<void> => {
    if (isInFlight.current) return;
    isInFlight.current = true;
    setIsPending(true);
    setError(undefined);
    try {
      await updateStudentWorkoutGoal(studentId, goal);
      toast.success(
        goal === null ? 'Meta removida' : 'Meta salva',
        goal === null ? 'O aluno está sem meta mensal.' : `${goal} treinos por mês.`,
      );
      setIsOpen(false);
      onSaved();
    } catch (cause: unknown) {
      setError(toErrorMessage(cause, SAVE_FALLBACK_MESSAGE));
    } finally {
      isInFlight.current = false;
      setIsPending(false);
    }
  };

  const submit = (event?: BaseSyntheticEvent): Promise<void> =>
    form.handleSubmit((values) => save(Number(values.goal)))(event);

  return {
    form,
    isOpen,
    open,
    close,
    submission: { isPending, error, submit },
    remove: () => save(null),
  };
}
