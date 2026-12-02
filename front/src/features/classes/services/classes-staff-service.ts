import { z } from 'zod';
import { ApiError } from '@/lib/api-error';
import { api } from '@/lib/api-client';
import {
  gymClassSchema,
  rosterEntrySchema,
  type GymClass,
  type RosterEntry,
} from '../schemas/class-schema';
import { instructorSchema, type Instructor } from '../schemas/instructor-schema';

const CLASSES_PATH = '/classes';
const USERS_PATH = '/users';
const FORBIDDEN_STATUS = 403;

// Corpo de POST/PATCH. `description: null` limpa a descrição; `instructorId` ausente fica sem instrutor.
export type ClassPayload = {
  name: string;
  description: string | null;
  instructorId: string | undefined;
  startsAt: string;
  durationMinutes: number;
  capacity: number;
};

function classPath(classId: string): string {
  return `${CLASSES_PATH}/${encodeURIComponent(classId)}`;
}

export function createClass(payload: ClassPayload): Promise<GymClass> {
  return api.post(CLASSES_PATH, gymClassSchema, payload);
}

export function updateClass(classId: string, payload: Partial<ClassPayload>): Promise<GymClass> {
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

// Só admin enxerga todos os usuários. Para instrutor a API responde 403: a lista fica vazia
// (o select mostra só "Sem instrutor") em vez de virar erro na tela.
export async function listInstructors(): Promise<Instructor[]> {
  try {
    return await api.get(USERS_PATH, z.array(instructorSchema), { role: 'instructor' });
  } catch (cause: unknown) {
    if (cause instanceof ApiError && cause.statusCode === FORBIDDEN_STATUS) return [];
    throw cause;
  }
}
