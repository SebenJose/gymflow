'use client';

import { useEffect, useState } from 'react';

// Aula que começa com a página aberta perde o botão em até esse intervalo, sem recarregar.
const NOW_REFRESH_INTERVAL_MS = 30_000;

export function useNow(): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), NOW_REFRESH_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, []);

  return now;
}
