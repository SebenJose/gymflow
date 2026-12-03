import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { STUDENT_FILTERS, type StudentFilter } from '../utils/student-filters';

type StudentFilterChipsProps = {
  value: StudentFilter;
  counts: Record<StudentFilter, number>;
  onChange: (filter: StudentFilter) => void;
};

// Botões de alternância: `aria-pressed` diz qual filtro está valendo.
export function StudentFilterChips({
  value,
  counts,
  onChange,
}: StudentFilterChipsProps): ReactElement {
  return (
    <div role="group" aria-label="Filtrar alunos" className="flex flex-wrap gap-2">
      {STUDENT_FILTERS.map((filter) => {
        const isSelected = filter.value === value;
        return (
          <button
            key={filter.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(filter.value)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
              isSelected
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-border bg-surface text-muted hover:text-foreground',
            )}
          >
            {filter.label} · {counts[filter.value]}
          </button>
        );
      })}
    </div>
  );
}
