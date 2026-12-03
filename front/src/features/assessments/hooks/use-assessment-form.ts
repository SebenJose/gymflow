'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { getAcademyToday } from '@/lib/academy-time';
import { toErrorMessage } from '@/lib/error-message';
import type { Submission } from '@/lib/submission';
import { toast } from '@/stores/toast-store';
import { assessmentFormSchema, type AssessmentFormValues } from '../schemas/assessment-form-schema';
import { createAssessment } from '../services/assessments-service';
import { emptyAssessmentForm, toAssessmentPayload } from '../utils/assessment-payload';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar a avaliação. Tente novamente.';

export type UseAssessmentFormResult = {
  form: UseFormReturn<AssessmentFormValues>;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  submission: Submission;
};

/** Diálogo "Nova avaliação" de um aluno. `onCreated` recarrega a lista. */
export function useAssessmentForm(
  studentId: string,
  onCreated: () => void,
): UseAssessmentFormResult {
  const form = useForm<AssessmentFormValues>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: emptyAssessmentForm(getAcademyToday()),
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo envio antes do render não grava a avaliação duas vezes.
  const isInFlight = useRef(false);

  const open = (): void => {
    form.reset(emptyAssessmentForm(getAcademyToday()));
    setError(undefined);
    setIsOpen(true);
  };

  const close = (): void => {
    if (!isInFlight.current) setIsOpen(false);
  };

  const save = async (values: AssessmentFormValues): Promise<void> => {
    setIsPending(true);
    setError(undefined);
    try {
      await createAssessment(toAssessmentPayload(studentId, values));
      toast.success('Avaliação registrada', 'A avaliação física foi salva.');
      setIsOpen(false);
      onCreated();
    } catch (cause: unknown) {
      // O diálogo continua aberto e mostra o erro no alerta.
      setError(toErrorMessage(cause, SAVE_FALLBACK_MESSAGE));
    } finally {
      setIsPending(false);
    }
  };

  const submit = (event?: BaseSyntheticEvent): Promise<void> => {
    event?.preventDefault();
    if (isInFlight.current) return Promise.resolve();
    isInFlight.current = true;
    return form
      .handleSubmit(save)()
      .finally(() => {
        isInFlight.current = false;
      });
  };

  return { form, isOpen, open, close, submission: { isPending, error, submit } };
}
