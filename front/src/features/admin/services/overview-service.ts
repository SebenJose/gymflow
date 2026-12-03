import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  overviewSchema,
  unitOptionSchema,
  type Overview,
  type UnitOption,
} from '../schemas/overview-schema';

const OVERVIEW_PATH = '/reports/overview';
const UNITS_PATH = '/units';

/** Sem unidade, a API soma todas. */
export function getOverview(unitId: string | undefined): Promise<Overview> {
  return api.get(OVERVIEW_PATH, overviewSchema, unitId === undefined ? undefined : { unitId });
}

export function listUnitOptions(): Promise<UnitOption[]> {
  return api.get(UNITS_PATH, z.array(unitOptionSchema));
}
