'use client';

import { Flag, Pause, Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { TrainingSession } from '../hooks/use-training-session';
import type { Session } from '../schemas/session-schema';
import { SessionTimer } from './session-timer';

type OpenSessionControlsProps = {
  session: Session;
  training: TrainingSession;
};

// Treino desta ficha em aberto: cronômetro, pausar/retomar e finalizar.
export function OpenSessionControls({ session, training }: OpenSessionControlsProps): ReactElement {
  const isPaused = session.status === 'paused';
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SessionTimer session={session} />
      <Button
        variant="secondary"
        disabled={training.isBusy}
        onClick={isPaused ? training.resume : training.pause}
      >
        {isPaused ? (
          <Play aria-hidden="true" className="size-4" />
        ) : (
          <Pause aria-hidden="true" className="size-4" />
        )}
        {isPaused ? 'Retomar' : 'Pausar'}
      </Button>
      <Button disabled={training.isBusy} onClick={training.finish}>
        <Flag aria-hidden="true" className="size-4" />
        Finalizar treino
      </Button>
    </div>
  );
}
