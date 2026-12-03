import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { MOCK_EXERCISES, MOCK_WORKOUT } from '../constants/landing-mocks';
import { ProgressTrack } from './progress-track';

// Desenho de uma ficha em execução (ilustração decorativa, sem dados reais).
export function WorkoutChecklistMock(): ReactElement {
  return (
    <div
      aria-hidden
      className="flex flex-col gap-4 rounded-[20px] border border-border bg-surface p-4 md:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="flex flex-col gap-0.5">
          <span className="text-lg font-semibold text-foreground">{MOCK_WORKOUT.title}</span>
          <span className="text-[13px] text-muted">{MOCK_WORKOUT.subtitle}</span>
        </span>
        <span className="text-[22px] font-semibold tracking-[-0.7px] text-primary">
          {MOCK_WORKOUT.progressLabel}
        </span>
      </div>
      <ProgressTrack widthClass={MOCK_WORKOUT.progressWidthClass} />
      <ul>
        {MOCK_EXERCISES.map((exercise) => (
          <li key={exercise.name} className="flex items-center gap-3.5 border-t border-border py-3">
            <span
              className={cn(
                'grid size-6 shrink-0 place-items-center rounded-lg',
                exercise.isDone
                  ? 'bg-primary text-primary-foreground'
                  : 'border-[1.5px] border-muted',
              )}
            >
              {exercise.isDone ? <Check className="size-3.5" /> : null}
            </span>
            <span className="flex flex-col gap-0.5">
              <span
                className={cn('font-medium', exercise.isDone ? 'text-muted' : 'text-foreground')}
              >
                {exercise.name}
              </span>
              <span className="text-[13px] text-muted">{exercise.prescription}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
