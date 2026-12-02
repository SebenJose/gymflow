import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import { sessionUserSchema, useSessionStore } from '@/stores/session-store';

const CURRENT_USER_PATH = '/users/me';
const UNAUTHORIZED_STATUS = 401;
const NOT_FOUND_STATUS = 404;

export type SessionValidationResult = {
  hasFailed: boolean;
  isChecking: boolean;
  retry: () => void;
};

/**
 * Confirma a sessão no servidor (GET /users/me, com o cookie) enquanto o status está 'unknown'.
 * É a fonte da verdade: resposta 200 vira sessão; 401 encerra a sessão via api-client.
 */
export function useSessionValidation(): SessionValidationResult {
  const status = useSessionStore((state) => state.status);
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (status !== 'unknown') return;
    let isCurrent = true;

    api.get(CURRENT_USER_PATH, sessionUserSchema).then(
      (user) => {
        if (isCurrent) useSessionStore.getState().confirmSession(user);
      },
      (cause: unknown) => {
        if (!isCurrent) return;
        // 401 já foi tratado pelo api-client. Refazer a checagem cobre a sessão que mudou durante
        // a requisição: se ainda estiver 'unknown', a validação não pode ficar pendente para sempre.
        if (cause instanceof ApiError && cause.statusCode === UNAUTHORIZED_STATUS) {
          setAttempt((current) => current + 1);
          return;
        }
        // 404: o cookie é válido mas o usuário não existe mais.
        if (cause instanceof ApiError && cause.statusCode === NOT_FOUND_STATUS) {
          useSessionStore.getState().signOut();
          return;
        }
        setHasError(true);
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [status, attempt]);

  const retry = useCallback((): void => {
    setHasError(false);
    setAttempt((current) => current + 1);
  }, []);

  const isChecking = status === 'unknown';
  return {
    hasFailed: isChecking && hasError,
    isChecking: isChecking && !hasError,
    retry,
  };
}
