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
import { formatWorkoutCount } from '../utils/student-profile';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar a meta. Tente novamente.';

export type UseWorkoutGoalEditorResult = {
  form: UseFormReturn<WorkoutGoalFormValues>;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  submission: Submission;
  // Remove a meta atual (só aparece quando o aluno tem uma).
  remove: () => Promise<void>;
  // Meta em vigor: a última salva aqui ou, antes disso, a do resumo do aluno.
  goal: number | null;
};

/**
 * Diálogo "Meta do mês" do aluno. A meta salva fica guardada aqui: a página não recarrega o
 * aluno (uma falha nessa recarga esconderia a tela inteira por uma mudança que deu certo).
 */
export function useWorkoutGoalEditor(
  studentId: string,
  initialGoal: number | null,
): UseWorkoutGoalEditorResult {
  const [savedGoal, setSavedGoal] = useState<number | null | undefined>(undefined);
  const currentGoal = savedGoal === undefined ? initialGoal : savedGoal;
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
        goal === null ? 'O aluno está sem meta mensal.' : `${formatWorkoutCount(goal)} por mês.`,
      );
      setSavedGoal(goal);
      setIsOpen(false);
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
    goal: currentGoal,
  };
}
