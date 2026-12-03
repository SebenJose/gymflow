import type { ReactElement } from 'react';
import { RECENT_WINDOW_DAYS } from '../utils/student-activity';

type StudentFrequencyProps = {
  // Dias com treino nos últimos 30.
  days: number;
};

// <progress> estilizado por classes, sem style inline: barra sobre a janela de 30 dias.
const BAR_CLASSES =
  'h-1.5 w-20 appearance-none overflow-hidden rounded-full border-0 bg-transparent [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-surface-2 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary';

export function StudentFrequency({ days }: StudentFrequencyProps): ReactElement {
  return (
    <div className="flex items-center gap-2.5">
      <progress
        value={Math.min(days, RECENT_WINDOW_DAYS)}
        max={RECENT_WINDOW_DAYS}
        aria-label={`${days} dias com treino nos últimos ${RECENT_WINDOW_DAYS}`}
        className={BAR_CLASSES}
      />
      <span aria-hidden="true">{days}×</span>
    </div>
  );
}
