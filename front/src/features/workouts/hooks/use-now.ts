'use client';

import { useEffect, useState } from 'react';

const TICK_MS = 1000;

// Hora atual que se atualiza a cada segundo enquanto `isTicking`; parado, fica no último valor.
export function useNow(isTicking: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!isTicking) return undefined;
    const tick = (): void => setNow(Date.now());
    // Primeiro tique logo depois de voltar a contar, para não mostrar a hora de quando parou.
    const firstTick = setTimeout(tick, 0);
    const timer = setInterval(tick, TICK_MS);
    return () => {
      clearTimeout(firstTick);
      clearInterval(timer);
    };
  }, [isTicking]);

  return now;
}
