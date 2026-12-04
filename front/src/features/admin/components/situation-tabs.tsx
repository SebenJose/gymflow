import type { ReactElement } from 'react';
import type { SituationFilter } from '../schemas/subscription-schema';
import { SITUATION_TABS } from '../utils/subscription-situation';

type SituationTabsProps = {
  value: SituationFilter;
  onChange: (next: SituationFilter) => void;
};

export function SituationTabs({ value, onChange }: SituationTabsProps): ReactElement {
  return (
    <div
      role="group"
      aria-label="Filtrar por situação"
      className="flex w-fit max-w-full flex-wrap gap-1 rounded-[10px] border border-border bg-surface p-1"
    >
      {SITUATION_TABS.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-[13px] transition-colors ${
              isActive
                ? 'bg-background font-semibold text-foreground'
                : 'font-medium text-muted hover:text-foreground'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
