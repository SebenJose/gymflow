import type { ReactElement } from 'react';
import { Select } from '@/components/ui/select';
import type { UnitOption } from '../schemas/overview-schema';

const ALL_UNITS = '';

type UnitSelectProps = {
  units: readonly UnitOption[];
  // undefined: todas as unidades.
  value: string | undefined;
  onChange: (unitId: string | undefined) => void;
};

export function UnitSelect({ units, value, onChange }: UnitSelectProps): ReactElement {
  return (
    <div className="w-52">
      <label htmlFor="overview-unit" className="sr-only">
        Unidade
      </label>
      <Select
        id="overview-unit"
        className="h-10"
        value={value ?? ALL_UNITS}
        onChange={(event) =>
          onChange(event.target.value === ALL_UNITS ? undefined : event.target.value)
        }
      >
        <option value={ALL_UNITS}>Todas as unidades</option>
        {units.map((unit) => (
          <option key={unit.id} value={unit.id}>
            {unit.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
