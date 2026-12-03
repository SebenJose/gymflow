'use client';

import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { useElapsedSeconds } from '../hooks/use-elapsed-seconds';
import type { Session } from '../schemas/session-schema';
import { formatClock } from '../utils/session-time';

type SessionTimerProps = {
  session: Session;
};

export function SessionTimer({ session }: SessionTimerProps): ReactElement {
  const seconds = useElapsedSeconds(session);
  const isPaused = session.status === 'paused';
  return (
    <div className="flex items-center gap-3">
      <Badge tone={isPaused ? 'neutral' : 'primary'} dot>
        {isPaused ? 'Pausado' : 'Em andamento'}
      </Badge>
      {/* O tempo muda a cada segundo: o leitor de tela lê só quando o usuário chega nele. */}
      <time
        dateTime={`PT${seconds}S`}
        aria-label={`Tempo de treino ${formatClock(seconds)}`}
        className="text-lg font-semibold text-foreground tabular-nums"
      >
        {formatClock(seconds)}
      </time>
    </div>
  );
}
