'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';
import { toErrorMessage } from '@/lib/error-message';
import type { Submission } from '@/lib/submission';
import { toast } from '@/stores/toast-store';
import {
  EMPTY_PASSWORD_CHANGE,
  passwordChangeSchema,
  type PasswordChangeValues,
} from '../schemas/password-change-schema';
import { updateMyProfile } from '../services/profile-service';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível alterar a senha. Tente novamente.';

export type PasswordChangeForm = {
  form: UseFormReturn<PasswordChangeValues>;
  submission: Submission;
};

// Senha errada volta 400 da API com a mensagem dela; os campos ficam preenchidos para corrigir.
export function usePasswordChangeForm(): PasswordChangeForm {
  const form = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: EMPTY_PASSWORD_CHANGE,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>(undefined);

  const save = async (values: PasswordChangeValues): Promise<void> => {
    setIsSaving(true);
    setSaveError(undefined);
    try {
      await updateMyProfile(values);
      toast.success('Senha alterada');
      form.reset(EMPTY_PASSWORD_CHANGE);
    } catch (cause: unknown) {
      setSaveError(toErrorMessage(cause, SAVE_FALLBACK_MESSAGE));
    } finally {
      setIsSaving(false);
    }
  };

  return {
    form,
    submission: {
      isPending: isSaving,
      error: saveError,
      submit: useSingleFlightSubmit(form, save),
    },
  };
}
