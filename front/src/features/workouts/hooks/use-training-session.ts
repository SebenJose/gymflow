'use client';

import { useState } from 'react';
import { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import { toast } from '@/stores/toast-store';
import type { Session } from '../schemas/session-schema';
import {
  finishSession,
  getOpenSession,
  pauseSession,
  resumeSession,
  startSession,
} from '../services/sessions-service';

const SAVE_ERROR_TITLE = 'Não foi possível atualizar o treino';
const SAVE_ERROR_HINT = 'Verifique sua conexão e tente novamente.';

export type TrainingSession = {
  // Treino em aberto do aluno, de qualquer ficha. `undefined` enquanto carrega.
  open: Session | null | undefined;
  // Último treino finalizado nesta tela, para mostrar a duração.
  finished: Session | undefined;
  isBusy: boolean;
  start: () => void;
  pause: () => void;
  resume: () => void;
  finish: () => void;
};

// O 409 diz que a tela está desatualizada (ex.: outro aparelho): a mensagem da API explica o quê.
function errorHint(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : SAVE_ERROR_HINT;
}

/** Início, pausa e fim do treino da ficha `workoutId`. */
export function useTrainingSession(workoutId: string): TrainingSession {
  const openState = useAsync(getOpenSession);
  const [override, setOverride] = useState<{ open: Session | null } | undefined>(undefined);
  const [finished, setFinished] = useState<Session | undefined>(undefined);
  const [isBusy, setIsBusy] = useState(false);
  const open = override === undefined ? openState.data : override.open;

  const run = async (action: () => Promise<Session>): Promise<void> => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      const session = await action();
      setOverride({ open: session.status === 'finished' ? null : session });
      if (session.status === 'finished') setFinished(session);
    } catch (cause: unknown) {
      toast.error(SAVE_ERROR_TITLE, errorHint(cause));
      setOverride(undefined);
      openState.reload();
    } finally {
      setIsBusy(false);
    }
  };

  const withOpen = (action: (id: string) => Promise<Session>) => (): void => {
    if (open === null || open === undefined) return;
    void run(() => action(open.id));
  };

  return {
    open,
    finished,
    isBusy,
    start: () => {
      setFinished(undefined);
      void run(() => startSession(workoutId));
    },
    pause: withOpen(pauseSession),
    resume: withOpen(resumeSession),
    finish: withOpen(finishSession),
  };
}
