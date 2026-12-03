import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';

type ProgressBarProps = {
  value: number;
  max: number;
  label: string;
  className?: string | undefined;
  // Verde para algo concluído (ex.: ficha feita por inteiro); o padrão é a cor primária.
  tone?: 'primary' | 'success' | undefined;
};

// <progress> estilizado por classes: sem style inline. Os pseudo-elementos cobrem Chromium/Safari e Firefox.
export function ProgressBar({
  value,
  max,
  label,
  className,
  tone = 'primary',
}: ProgressBarProps): ReactElement {
  return (
    <progress
      value={value}
      max={max}
      aria-label={label}
      className={cn(
        'h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-transparent',
        '[&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-surface-2',
        '[&::-moz-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full',
        tone === 'success'
          ? '[&::-moz-progress-bar]:bg-success [&::-webkit-progress-value]:bg-success'
          : '[&::-moz-progress-bar]:bg-primary [&::-webkit-progress-value]:bg-primary',
        className,
      )}
    />
  );
}
