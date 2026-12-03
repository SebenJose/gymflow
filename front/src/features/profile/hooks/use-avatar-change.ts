'use client';

import { useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { useSessionStore } from '@/stores/session-store';
import { toast } from '@/stores/toast-store';
import { avatarFileSchema } from '../schemas/avatar-file-schema';
import { removeMyAvatar, uploadMyAvatar } from '../services/profile-service';

const UPLOAD_FALLBACK_MESSAGE = 'Não foi possível trocar a foto. Tente novamente.';
const REMOVE_FALLBACK_MESSAGE = 'Não foi possível remover a foto. Tente novamente.';

export type AvatarChange = {
  isPending: boolean;
  upload: (file: File) => void;
  remove: () => void;
};

// Mantém a foto do menu lateral igual à salva. Sem sessão (encerrada durante o envio), não faz nada.
function syncSessionAvatar(avatarUrl: string | null): void {
  const { user, setUser } = useSessionStore.getState();
  if (user !== null) setUser({ ...user, avatarUrl });
}

// Confere formato e tamanho do arquivo escolhido e envia; `onChanged` recarrega o perfil.
export function useAvatarChange(onChanged: () => void): AvatarChange {
  const [isPending, setIsPending] = useState(false);

  const run = async (
    action: () => Promise<string | null>,
    done: string,
    fallback: string,
  ): Promise<void> => {
    setIsPending(true);
    try {
      syncSessionAvatar(await action());
      toast.success(done);
      onChanged();
    } catch (cause: unknown) {
      toast.error(toErrorMessage(cause, fallback));
    } finally {
      setIsPending(false);
    }
  };

  const upload = (file: File): void => {
    if (isPending) return;
    const parsed = avatarFileSchema.safeParse(file);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? UPLOAD_FALLBACK_MESSAGE);
      return;
    }
    void run(
      async () => (await uploadMyAvatar(parsed.data)).avatarUrl,
      'Foto atualizada',
      UPLOAD_FALLBACK_MESSAGE,
    );
  };

  return {
    isPending,
    upload,
    remove: () => {
      if (isPending) return;
      void run(
        async () => {
          await removeMyAvatar();
          return null;
        },
        'Foto removida',
        REMOVE_FALLBACK_MESSAGE,
      );
    },
  };
}
