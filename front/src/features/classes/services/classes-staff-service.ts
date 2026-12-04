import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  gymClassSchema,
  rosterEntrySchema,
  type GymClass,
  type RosterEntry,
} from '../schemas/class-schema';
import { instructorSchema, type Instructor } from '../schemas/instructor-schema';
import { unitOptionSchema, type UnitOption } from '../schemas/unit-schema';

const CLASSES_PATH = '/classes';
const UNITS_PATH = '/units';
const MY_UNITS_PATH = '/users/me/units';
const myUnitSchema = unitOptionSchema.extend({ isActive: z.boolean(), isDefault: z.boolean() });

// Corpo de POST/PATCH. `description: null` limpa a descrição, `room: null` limpa a sala;
// `instructorId` ausente fica sem instrutor.
export type ClassPayload = {
  name: string;
  description: string | null;
  instructorId: string | undefined;
  unitId: string;
  room: string | null;
  startsAt: string;
  durationMinutes: number;
  capacity: number;
};

// Corpo do PATCH: sem unidade e instrutor quando eles não mudam; `instructorId: null` tira o instrutor.
export type ClassChanges = Omit<ClassPayload, 'unitId' | 'instructorId'> & {
  unitId?: string;
  instructorId?: string | null;
};

function classPath(classId: string): string {
  return `${CLASSES_PATH}/${encodeURIComponent(classId)}`;
}

export function createClass(payload: ClassPayload): Promise<GymClass> {
  return api.post(CLASSES_PATH, gymClassSchema, payload);
}

export function updateClass(classId: string, payload: ClassChanges): Promise<GymClass> {
  return api.patch(classPath(classId), gymClassSchema, payload);
}

export function deleteClass(classId: string): Promise<void> {
  return api.delete(classPath(classId));
}

export function listRoster(classId: string): Promise<RosterEntry[]> {
  return api.get(`${classPath(classId)}/bookings`, z.array(rosterEntrySchema));
}

export function markAttendance(
  classId: string,
  bookingId: string,
  attended: boolean,
): Promise<RosterEntry> {
  const path = `${classPath(classId)}/bookings/${encodeURIComponent(bookingId)}`;
  return api.patch(path, rosterEntrySchema, { attended });
}

// Unidades ativas da rede, a padrão primeiro (admin escolhe qualquer uma).
export function listUnits(): Promise<UnitOption[]> {
  return api.get(UNITS_PATH, z.array(unitOptionSchema));
}

// Unidades em que o instrutor logado atua: só nelas ele pode dar aula.
// A API devolve também as desativadas (em ordem de nome): elas não recebem aula nova, então saem,
// e a padrão vem primeiro, como em `listUnits`.
export async function listMyUnits(): Promise<UnitOption[]> {
  const units = await api.get(MY_UNITS_PATH, z.array(myUnitSchema));
  return units
    .filter((unit) => unit.isActive)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
    .map(({ id, name }) => ({ id, name }));
}

// Instrutores ativos que atuam na unidade: só eles podem dar aula nela.
export function listUnitInstructors(unitId: string): Promise<Instructor[]> {
  return api.get(
    `${UNITS_PATH}/${encodeURIComponent(unitId)}/instructors`,
    z.array(instructorSchema),
  );
}
