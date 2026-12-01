import type { ChangeEvent, ReactElement } from 'react';
import { Select } from '@/components/ui/select';
import { PERIOD_OPTIONS, type PeriodMonths } from '../utils/period';

type PeriodSelectProps = {
  value: PeriodMonths;
  onChange: (months: PeriodMonths) => void;
};

export function PeriodSelect({ value, onChange }: PeriodSelectProps): ReactElement {
  function handleChange(event: ChangeEvent<HTMLSelectElement>): void {
    const option = PERIOD_OPTIONS.find((item) => String(item.months) === event.target.value);
    if (option !== undefined) onChange(option.months);
  }

  return (
    <div className="w-full sm:w-56">
      <Select aria-label="Período" value={String(value)} onChange={handleChange}>
        {PERIOD_OPTIONS.map((option) => (
          <option key={option.months} value={option.months}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
