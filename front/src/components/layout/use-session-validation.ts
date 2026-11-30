import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import {
  sessionUserSchema,
  subscribeToSessionStorage,
  useSessionStore,
} from '@/stores/session-store';

const CURRENT_USER_PATH = '/users/me';
const NOT_FOUND_STATUS = 404;

export type SessionValidationResult = {
  hasFailed: boolean;
  retry: () => void;
};

/**
 * Confirma no servidor a sessão salva antes de liberar o shell. Roda ao hidratar e quando o token
 * muda; trocar só o usuário (ex.: após a própria validação) não dispara nova chamada.
 */
export function useSessionValidation(): SessionValidationResult {
  const hydrated = useSessionStore((state) => state.hydrated);
  const token = useSessionStore((state) => state.token);
  const validatedToken = useSessionStore((state) => state.validatedToken);
  // A falha fica presa ao token que falhou: outro token (logout, login em outra aba) não herda o erro.
  const [failedToken, setFailedToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => subscribeToSessionStorage(), []);

  useEffect(() => {
    let isCurrent = true;
    const needsValidation = hydrated && token !== null && validatedToken !== token;

    if (needsValidation) {
      api.get(CURRENT_USER_PATH, sessionUserSchema).then(
        (user) => {
          if (!isCurrent) return;
          useSessionStore.getState().setSession(token, user);
        },
        (cause: unknown) => {
          if (!isCurrent) return;
          // 401 já foi tratado pelo api-client (sessão limpa e levada ao login).
          if (cause instanceof ApiError && cause.statusCode === 401) return;
          // 404: o JWT é válido mas o usuário não existe mais. Sem sessão, o guard leva ao login.
          if (cause instanceof ApiError && cause.statusCode === NOT_FOUND_STATUS) {
            useSessionStore.getState().clear();
            return;
          }
          setFailedToken(token);
        },
      );
    }

    return () => {
      isCurrent = false;
    };
  }, [hydrated, token, validatedToken, attempt]);

  const retry = useCallback((): void => {
    setFailedToken(null);
    setAttempt((current) => current + 1);
  }, []);

  return {
    hasFailed: isValidationFailed({ failedToken, token, validatedToken }),
    retry,
  };
}

type ValidationFailureInput = {
  failedToken: string | null;
  token: string | null;
  validatedToken: string | null;
};

// Erro só vale para o token que falhou e enquanto ele não foi confirmado.
function isValidationFailed({
  failedToken,
  token,
  validatedToken,
}: ValidationFailureInput): boolean {
  return failedToken !== null && failedToken === token && validatedToken !== token;
}
