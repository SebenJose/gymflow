import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useId, type ReactElement } from 'react';
import { Select } from '@/components/ui/select';
import { ALL_UNITS } from '../hooks/use-staff-week';
import type { UnitOption } from '../schemas/unit-schema';

const NAV_BUTTON_CLASSES =
  'inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-border-strong bg-surface text-foreground transition-colors hover:bg-surface-2';

type WeekNavigation = { label: string; onPrevious: () => void; onNext: () => void };
type UnitFilter = {
  units: readonly UnitOption[];
  value: string;
  onChange: (unitId: string) => void;
};

type StaffWeekToolbarProps = {
  week: WeekNavigation;
  unitFilter: UnitFilter;
};

// Troca de semana e filtro de unidade, acima da grade.
export function StaffWeekToolbar({ week, unitFilter }: StaffWeekToolbarProps): ReactElement {
  const unitSelectId = useId();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="Trocar de semana" className="flex items-center gap-2">
        <button
          type="button"
          onClick={week.onPrevious}
          aria-label="Semana anterior"
          className={NAV_BUTTON_CLASSES}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        <p className="min-w-36 text-center text-sm font-semibold text-foreground">{week.label}</p>
        <button
          type="button"
          onClick={week.onNext}
          aria-label="Próxima semana"
          className={NAV_BUTTON_CLASSES}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </nav>
      <div className="sm:w-64">
        <label htmlFor={unitSelectId} className="sr-only">
          Unidade
        </label>
        <Select
          id={unitSelectId}
          value={unitFilter.value}
          onChange={(event) => unitFilter.onChange(event.target.value)}
        >
          <option value={ALL_UNITS}>Todas as unidades</option>
          {unitFilter.units.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
