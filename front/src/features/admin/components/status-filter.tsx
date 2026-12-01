import type { ReactElement } from 'react';
import type { SubscriptionStatusFilter } from '../schemas/subscription-schema';

type StatusFilterOption = {
  value: SubscriptionStatusFilter;
  label: string;
};

const OPTIONS: readonly StatusFilterOption[] = [
  { value: 'all', label: 'Todas' },
  { value: 'active', label: 'Ativas' },
  { value: 'suspended', label: 'Suspensas' },
  { value: 'cancelled', label: 'Canceladas' },
];

type StatusFilterProps = {
  value: SubscriptionStatusFilter;
  onChange: (next: SubscriptionStatusFilter) => void;
};

export function StatusFilter({ value, onChange }: StatusFilterProps): ReactElement {
  return (
    <div
      role="group"
      aria-label="Filtrar por situação"
      className="flex w-fit max-w-full flex-wrap gap-1 rounded-[10px] border border-border bg-surface p-1"
    >
      {OPTIONS.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`rounded-lg px-3 py-1.5 text-[13px] transition-colors ${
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
