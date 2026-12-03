import { Timer } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { RestTimer } from '../hooks/use-rest-timer';
import { formatClock } from '../utils/session-time';

type RestTimerCardProps = {
  restSeconds: number;
  timer: RestTimer;
};

// Parado, mostra o descanso prescrito e "Iniciar"; correndo, a contagem regressiva e "Pular".
export function RestTimerCard({ restSeconds, timer }: RestTimerCardProps): ReactElement {
  const isRunning = timer.secondsLeft !== undefined;
  const seconds = timer.secondsLeft ?? restSeconds;

  return (
    <div className="flex items-center gap-4 rounded-xl bg-background px-4 py-3.5">
      <Timer
        aria-hidden="true"
        className={isRunning ? 'size-5 text-primary' : 'size-5 text-muted'}
      />
      <div className="flex flex-1 flex-col">
        <span className="text-xs text-muted">Descanso</span>
        <time
          dateTime={`PT${seconds}S`}
          aria-label={`Descanso de ${formatClock(seconds)}`}
          className="font-mono text-xl font-semibold text-foreground tabular-nums"
        >
          {formatClock(seconds)}
        </time>
      </div>
      <Button variant="ghost" onClick={isRunning ? timer.skip : timer.start}>
        {isRunning ? 'Pular' : 'Iniciar'}
      </Button>
    </div>
  );
}
