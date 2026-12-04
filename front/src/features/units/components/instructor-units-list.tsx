import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { SwitchField } from '@/components/ui/switch-field';
import type { Unit } from '../schemas/unit-schema';

const SKELETON_COUNT = 3;

type InstructorUnitsListProps = {
  // undefined enquanto carrega.
  units: Unit[] | undefined;
  selectedIds: ReadonlySet<string>;
  isDisabled: boolean;
  onToggle: (unitId: string) => void;
};

export function InstructorUnitsList({
  units,
  selectedIds,
  isDisabled,
  onToggle,
}: InstructorUnitsListProps): ReactElement {
  if (units === undefined) {
    return (
      <div role="status" aria-label="Carregando unidades" className="flex flex-col gap-4">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    );
  }
  if (units.length === 0) {
    return <p>Nenhuma unidade ativa. Cadastre uma em Unidades.</p>;
  }
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="sr-only">Unidades</legend>
      {units.map((unit) => (
        <SwitchField
          key={unit.id}
          label={unit.name}
          hint={unitHint(unit)}
          checked={selectedIds.has(unit.id)}
          disabled={isDisabled}
          onChange={() => onToggle(unit.id)}
        />
      ))}
    </fieldset>
  );
}

function unitHint(unit: Unit): string {
  if (!unit.isActive) return 'Desativada: se desmarcar, não dá para marcar de novo';
  return unit.address ?? 'Sem endereço';
}
