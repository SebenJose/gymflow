'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { toErrorMessage } from '@/lib/error-message';
import type { Submission } from '@/lib/submission';
import { useSessionStore, type SessionUser } from '@/stores/session-store';
import { toast } from '@/stores/toast-store';
import {
  profileFormSchema,
  toProfileFormValues,
  toProfileUpdate,
  type ProfileFormValues,
} from '../schemas/profile-form-schema';
import type { Profile } from '../schemas/profile-schema';
import { updateMyProfile } from '../services/profile-service';

const SAVE_FALLBACK_MESSAGE = 'Não foi possível salvar o perfil. Tente novamente.';
const PROFILE_UPDATED_TITLE = 'Perfil atualizado';
const PASSWORD_UPDATED_TITLE = 'Senha alterada';

export type UseEditProfileResult = {
  form: UseFormReturn<ProfileFormValues>;
  isOpen: boolean;
  submission: Submission;
  open: () => void;
  close: () => void;
};

// Isolado de propósito: trocar a sessão (ex.: para cookie) mexe só nesta função.
function syncSessionUser(user: SessionUser): void {
  const { token, setSession } = useSessionStore.getState();
  // Sem token (sessão encerrada durante o envio) não há o que atualizar.
  if (token === null) return;
  setSession(token, { id: user.id, name: user.name, email: user.email, role: user.role });
}

// `onSaved` é chamado após o sucesso (ex.: recarregar o perfil exibido).
export function useEditProfile(
  profile: Profile | undefined,
  onSaved: () => void,
): UseEditProfileResult {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: '', currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo envio antes do render não envia duas vezes nem permite fechar.
  const isInFlight = useRef(false);

  const open = (): void => {
    if (profile === undefined) return;
    form.reset(toProfileFormValues(profile));
    setSaveError(undefined);
    setIsOpen(true);
  };

  // Durante o envio o diálogo não fecha: a resposta chegaria em um formulário já descartado.
  const close = (): void => {
    if (isInFlight.current) return;
    setIsOpen(false);
  };

  const save = async (values: ProfileFormValues): Promise<void> => {
    if (profile === undefined) return;
    const update = toProfileUpdate(values, profile.name);
    if (update === undefined) {
      setIsOpen(false);
      return;
    }
    setIsSaving(true);
    setSaveError(undefined);
    try {
      const updated = await updateMyProfile(update);
      syncSessionUser(updated);
      const title = update.name === undefined ? PASSWORD_UPDATED_TITLE : PROFILE_UPDATED_TITLE;
      toast.success(title);
      setIsOpen(false);
      onSaved();
    } catch (cause: unknown) {
      // O diálogo continua aberto com o alerta, sem toast e sem deslogar: 400 é erro de validação.
      setSaveError(toErrorMessage(cause, SAVE_FALLBACK_MESSAGE));
    } finally {
      setIsSaving(false);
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

  return {
    form,
    isOpen,
    submission: { isPending: isSaving, error: saveError, submit },
    open,
    close,
  };
}
