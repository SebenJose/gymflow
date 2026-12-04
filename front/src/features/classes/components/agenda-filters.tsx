import type { ReactElement } from 'react';
import { Select } from '@/components/ui/select';
import {
  ALL_MODALITIES,
  PERIOD_LABELS,
  type AgendaFilter,
  type DayPeriod,
  type PeriodFilter,
} from '../lib/agenda';

const PERIOD_OPTIONS: readonly DayPeriod[] = ['morning', 'evening'];
const SELECT_CLASSES = 'h-10 md:w-56';

type AgendaFiltersProps = {
  modalities: readonly string[];
  filter: AgendaFilter;
  onChange: (filter: AgendaFilter) => void;
};

function isPeriodFilter(value: string): value is PeriodFilter {
  return value === 'all' || value === 'morning' || value === 'evening';
}

export function AgendaFilters({ modalities, filter, onChange }: AgendaFiltersProps): ReactElement {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:flex">
      <label className="sr-only" htmlFor="agenda-modality">
        Modalidade
      </label>
      <Select
        id="agenda-modality"
        className={SELECT_CLASSES}
        value={filter.modality}
        onChange={(event) => onChange({ ...filter, modality: event.target.value })}
      >
        <option value={ALL_MODALITIES}>Todas as modalidades</option>
        {modalities.map((modality) => (
          <option key={modality} value={modality}>
            {modality}
          </option>
        ))}
      </Select>
      <label className="sr-only" htmlFor="agenda-period">
        Horário
      </label>
      <Select
        id="agenda-period"
        className={SELECT_CLASSES}
        value={filter.period}
        onChange={(event) => {
          const period = event.target.value;
          if (isPeriodFilter(period)) onChange({ ...filter, period });
        }}
      >
        <option value="all">Todos os horários</option>
        {PERIOD_OPTIONS.map((period) => (
          <option key={period} value={period}>
            {PERIOD_LABELS[period]}
          </option>
        ))}
      </Select>
    </div>
  );
}
