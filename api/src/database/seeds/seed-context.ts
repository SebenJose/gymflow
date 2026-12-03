import type { EntityManager } from 'typeorm';
import type { Plan } from '../../modules/plans/entities/plan.entity.js';
import type { Unit } from '../../modules/units/entities/unit.entity.js';
import type { User } from '../../modules/users/entities/user.entity.js';
import type { SeedPlanKey, SeedUserKey } from './seed-data.js';
import type { SeedUnitKey } from './seed-units.js';

/** O que toda etapa do seed recebe: a transação aberta e o "hoje" de referência das datas. */
export type SeedScope = {
  manager: EntityManager;
  /** Data de hoje no fuso da academia (`YYYY-MM-DD`). */
  today: string;
};

/** Entidades já criadas, para as etapas seguintes referenciarem pelas chaves do `seed-data`. */
export type SeedContext = SeedScope & {
  users: ReadonlyMap<SeedUserKey, User>;
  plans: ReadonlyMap<SeedPlanKey, Plan>;
  units: ReadonlyMap<SeedUnitKey, Unit>;
};

/** Os mapas são preenchidos a partir das mesmas constantes que os referenciam. */
export function pick<K, V>(map: ReadonlyMap<K, V>, key: K): V {
  const value = map.get(key);
  if (value === undefined) {
    throw new Error(`Seed: referência desconhecida "${String(key)}"`);
  }
  return value;
}
