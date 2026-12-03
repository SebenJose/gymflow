'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from '@/stores/toast-store';
import { restEndsAt, restSecondsLeft } from '../utils/rest-timer';
import { useNow } from './use-now';

const MS_PER_SECOND = 1000;

export type RestTimer = {
  // Segundos restantes; undefined quando não há descanso correndo.
  secondsLeft: number | undefined;
  start: () => void;
  skip: () => void;
};

// Descanso entre séries: começa ao marcar uma série e avisa com um toast quando acaba.
export function useRestTimer(restSeconds: number | null): RestTimer {
  const [endsAt, setEndsAt] = useState<number | undefined>(undefined);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const now = useNow(endsAt !== undefined);

  const clear = (): void => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = undefined;
  };

  // Sai da tela (troca de exercício) com o descanso correndo: o aviso não deve aparecer depois.
  useEffect(() => clear, []);

  const start = (): void => {
    if (restSeconds === null || restSeconds <= 0) return;
    clear();
    setEndsAt(restEndsAt(restSeconds, Date.now()));
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = undefined;
      setEndsAt(undefined);
      toast.success('Descanso terminado', 'Hora da próxima série.');
    }, restSeconds * MS_PER_SECOND);
  };

  const skip = (): void => {
    clear();
    setEndsAt(undefined);
  };

  // Logo depois de começar, `now` ainda é de antes: o limite evita mostrar mais que o descanso.
  const secondsLeft =
    endsAt === undefined ? undefined : Math.min(restSecondsLeft(endsAt, now), restSeconds ?? 0);
  return { secondsLeft, start, skip };
}
