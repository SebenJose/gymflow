import { InstructorUnit } from '../../modules/units/entities/instructor-unit.entity.js';
import { Unit } from '../../modules/units/entities/unit.entity.js';
import { pick, type SeedScope } from './seed-context.js';
import type { SeedUserKey } from './seed-data.js';

const SEED_UNITS = [
  { key: 'main', name: 'Unidade Principal', address: null, isDefault: true },
  {
    key: 'downtown',
    name: 'Unidade Centro',
    address: 'Av. Central, 1500 - Centro',
    isDefault: false,
  },
] as const;

export type SeedUnitKey = (typeof SEED_UNITS)[number]['key'];

/** Em quais unidades cada instrutor do seed atua. */
const SEED_INSTRUCTOR_UNITS: readonly { instructor: SeedUserKey; units: SeedUnitKey[] }[] = [
  { instructor: 'carla', units: ['main', 'downtown'] },
  { instructor: 'rafael', units: ['main'] },
];

type SeedUnitsScope = SeedScope & { users: ReadonlyMap<SeedUserKey, { id: string }> };

/**
 * Cria as unidades e liga os instrutores. Num banco migrado a migration já criou a padrão;
 * nesse caso ela é reaproveitada em vez de duplicada.
 */
export async function seedUnits({
  manager,
  users,
}: SeedUnitsScope): Promise<Map<SeedUnitKey, Unit>> {
  const units = new Map<SeedUnitKey, Unit>();
  const existingDefault = await manager.findOneBy(Unit, { isDefault: true });
  for (const { key, ...data } of SEED_UNITS) {
    const unit =
      data.isDefault && existingDefault !== null
        ? existingDefault
        : await manager.save(manager.create(Unit, data));
    units.set(key, unit);
  }
  for (const { instructor, units: unitKeys } of SEED_INSTRUCTOR_UNITS) {
    const instructorId = pick(users, instructor).id;
    await manager.insert(
      InstructorUnit,
      unitKeys.map((unitKey) => ({ instructorId, unitId: pick(units, unitKey).id })),
    );
  }
  return units;
}
