import type { UnitFormValues } from '../schemas/unit-form-schema';
import type { Unit } from '../schemas/unit-schema';
import type { CreateUnitPayload, UpdateUnitPayload } from '../services/units-service';

export function unitToFormValues(unit: Unit): UnitFormValues {
  return {
    name: unit.name,
    address: unit.address ?? '',
    isActive: unit.isActive,
    isDefault: unit.isDefault,
  };
}

// Unidade nova nasce ativa e não padrão (a API não aceita esses campos no POST).
export function toCreateUnitPayload(values: UnitFormValues): CreateUnitPayload {
  return {
    name: values.name,
    address: values.address === '' ? undefined : values.address,
  };
}

// `isDefault` só vai quando a unidade passa a ser a padrão: a API não aceita desmarcar.
export function toUpdateUnitPayload(values: UnitFormValues, unit: Unit): UpdateUnitPayload {
  return {
    name: values.name,
    address: values.address === '' ? null : values.address,
    isActive: values.isActive,
    isDefault: values.isDefault && !unit.isDefault ? true : undefined,
  };
}
