'use client';

import { Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { TrainingSession } from '../hooks/use-training-session';
import { formatDuration } from '../utils/session-time';
import { OpenSessionControls } from './open-session-controls';
import { OtherSessionNotice } from './other-session-notice';

type SessionControlsProps = {
  workoutId: string;
  training: TrainingSession;
};

// Começar, pausar e finalizar o treino desta ficha. Concluir exercícios não depende disso.
export function SessionControls({
  workoutId,
  training,
}: SessionControlsProps): ReactElement | null {
  const { open, finished } = training;
  if (open === undefined) return null;
  if (open !== null && open.workoutId === workoutId) {
    return <OpenSessionControls session={open} training={training} />;
  }
  if (open !== null) return <OtherSessionNotice session={open} />;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {finished?.durationSeconds == null ? null : (
        <p role="status" className="text-sm text-success">
          Treino finalizado em {formatDuration(finished.durationSeconds)}
        </p>
      )}
      <Button disabled={training.isBusy} onClick={training.start}>
        <Play aria-hidden="true" className="size-4" />
        Começar treino
      </Button>
    </div>
  );
}
