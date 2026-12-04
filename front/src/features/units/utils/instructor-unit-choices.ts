import type { Unit } from '../schemas/unit-schema';

// Opções do vínculo de um instrutor: as unidades ativas e as desativadas em que ele já atua
// (a API não deixa acrescentar unidade desativada, mas deixa mantê-la).
export function instructorUnitChoices(
  units: readonly Unit[],
  linkedIds: ReadonlySet<string>,
): Unit[] {
  return units.filter((unit) => unit.isActive || linkedIds.has(unit.id));
}

// Diferença simétrica: cada id trocado entra se estava fora e sai se estava dentro.
export function toggledSelection(
  base: ReadonlySet<string>,
  toggled: ReadonlySet<string>,
): Set<string> {
  const result = new Set(base);
  for (const id of toggled) {
    if (!result.delete(id)) result.add(id);
  }
  return result;
}

export function unitCountLabel(count: number): string {
  if (count === 0) return 'nenhuma unidade';
  return count === 1 ? '1 unidade' : `${count} unidades`;
}
