import { z } from 'zod';
import { api } from '@/lib/api-client';
import { unitSchema, type Unit } from '../schemas/unit-schema';

const UNITS_PATH = '/units';
const USERS_PATH = '/users';

export type CreateUnitPayload = {
  name: string;
  address?: string | undefined;
};

// Só os campos enviados mudam. `address: null` remove o endereço; `isDefault` só aceita true.
export type UpdateUnitPayload = {
  name?: string | undefined;
  address?: string | null | undefined;
  isActive?: boolean | undefined;
  isDefault?: true | undefined;
};

// Admin: inclui as desativadas.
export function listAllUnits(): Promise<Unit[]> {
  return api.get(UNITS_PATH, z.array(unitSchema), { includeInactive: true });
}

export function createUnit(payload: CreateUnitPayload): Promise<Unit> {
  return api.post(UNITS_PATH, unitSchema, payload);
}

export function updateUnit(unitId: string, payload: UpdateUnitPayload): Promise<Unit> {
  return api.patch(`${UNITS_PATH}/${encodeURIComponent(unitId)}`, unitSchema, payload);
}

export function deleteUnit(unitId: string): Promise<void> {
  return api.delete(`${UNITS_PATH}/${encodeURIComponent(unitId)}`);
}

export function listInstructorUnits(userId: string): Promise<Unit[]> {
  return api.get(`${USERS_PATH}/${encodeURIComponent(userId)}/units`, z.array(unitSchema));
}

// Substitui a lista inteira do instrutor; lista vazia remove todas.
export function setInstructorUnits(userId: string, unitIds: readonly string[]): Promise<Unit[]> {
  return api.put(`${USERS_PATH}/${encodeURIComponent(userId)}/units`, z.array(unitSchema), {
    unitIds,
  });
}
