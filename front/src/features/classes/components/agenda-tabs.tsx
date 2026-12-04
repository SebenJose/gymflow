import type { ReactElement } from 'react';
import type { AgendaTab } from '../lib/agenda';

type AgendaTabsProps = {
  tab: AgendaTab;
  // undefined enquanto as reservas carregam: a aba aparece sem o número.
  bookingCount: number | undefined;
  onChange: (tab: AgendaTab) => void;
};

// Mesmo visual das abas de situação das matrículas (B2): botões com aria-pressed num grupo.
export function AgendaTabs({ tab, bookingCount, onChange }: AgendaTabsProps): ReactElement {
  const options: readonly { value: AgendaTab; label: string }[] = [
    { value: 'agenda', label: 'Agenda' },
    {
      value: 'bookings',
      label: bookingCount === undefined ? 'Minhas reservas' : `Minhas reservas · ${bookingCount}`,
    },
  ];
  return (
    <div
      role="group"
      aria-label="Ver agenda ou minhas reservas"
      className="flex w-fit max-w-full gap-1 rounded-xl border border-border bg-surface p-1"
    >
      {options.map((option) => {
        const isActive = option.value === tab;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm whitespace-nowrap transition-colors ${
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
