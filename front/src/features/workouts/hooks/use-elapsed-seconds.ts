'use client';

import type { Session } from '../schemas/session-schema';
import { elapsedSeconds } from '../utils/session-time';
import { useNow } from './use-now';

// Tempo de treino ao vivo: só avança enquanto o treino está em andamento.
export function useElapsedSeconds(session: Session): number {
  const now = useNow(session.status === 'active');
  return elapsedSeconds(session, now);
}
