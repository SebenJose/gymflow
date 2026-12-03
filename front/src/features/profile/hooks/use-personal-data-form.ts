'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';
import { toErrorMessage } from '@/lib/error-message';
import type { Submission } from '@/lib/submission';
import { useSessionStore } from '@/stores/session-store';
import { toast } from '@/stores/toast-store';
import {
  personalDataSchema,
  toPersonalDataUpdate,
  toPersonalDataValues,
  type PersonalDataValues,
} from '../schemas/personal-data-schema';
import type { Profile } from '../schemas/profile-schema';
import { updateMyProfile } from '../services/profile-service';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar seus dados. Tente novamente.';

export type PersonalDataForm = {
  form: UseFormReturn<PersonalDataValues>;
  submission: Submission;
  discard: () => void;
};

// Mantém o nome exibido no shell igual ao salvo. Sem sessão (encerrada durante o envio), não faz nada.
function syncSessionName(profile: Profile): void {
  const { user, setUser } = useSessionStore.getState();
  if (user !== null) setUser({ ...user, name: profile.name });
}

// `onSaved` recarrega o perfil; o perfil novo reposiciona o formulário (efeito abaixo).
export function usePersonalDataForm(profile: Profile, onSaved: () => void): PersonalDataForm {
  const form = useForm<PersonalDataValues>({
    resolver: zodResolver(personalDataSchema),
    defaultValues: toPersonalDataValues(profile),
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  const { reset } = form;

  // Perfil novo (salvo ou recarregado): o formulário volta a refletir o que está no servidor.
  useEffect(() => {
    reset(toPersonalDataValues(profile));
  }, [profile, reset]);

  const save = async (values: PersonalDataValues): Promise<void> => {
    const update = toPersonalDataUpdate(values, profile);
    if (update === undefined) return;
    setIsSaving(true);
    setSaveError(undefined);
    try {
      const updated = await updateMyProfile(update);
      syncSessionName(updated);
      toast.success('Dados atualizados');
      onSaved();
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
    discard: (): void => {
      setSaveError(undefined);
      reset(toPersonalDataValues(profile));
    },
  };
}
