import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { DayChip } from '../lib/day-chip';

type DayStripProps = {
  days: readonly DayChip[];
  selectedDay: string;
  onSelect: (day: string) => void;
};

// Faixa de dias do protótipo: no celular os botões dividem a largura e mostram só a inicial.
export function DayStrip({ days, selectedDay, onSelect }: DayStripProps): ReactElement {
  return (
    <div role="group" aria-label="Escolher o dia" className="flex gap-2">
      {days.map((chip) => {
        const isSelected = chip.day === selectedDay;
        return (
          <button
            key={chip.day}
            type="button"
            aria-pressed={isSelected}
            aria-label={chip.label}
            onClick={() => onSelect(chip.day)}
            className={cn(
              'flex h-[52px] min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border transition-colors md:h-[60px] md:w-16 md:flex-none',
              isSelected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-surface text-foreground hover:bg-surface-2',
            )}
          >
            <span
              aria-hidden="true"
              className={cn('text-xs', isSelected ? 'font-medium' : 'text-muted')}
            >
              <span className="md:hidden">{chip.initial}</span>
              <span className="hidden md:inline">{chip.weekday}</span>
            </span>
            <span aria-hidden="true" className="font-mono text-lg font-semibold">
              {chip.dayNumber}
            </span>
          </button>
        );
      })}
    </div>
  );
}
