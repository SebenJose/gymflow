import type { GymClass } from '../schemas/class-schema';
import type { ClassFormValues } from '../schemas/class-form-schema';
import type { Instructor } from '../schemas/instructor-schema';
import type { UnitOption } from '../schemas/unit-schema';
import type { ClassChanges, ClassPayload } from '../services/classes-staff-service';
import { toLocalDayKey } from '../lib/week';
import { toIsoWithLocalOffset, toLocalTimeInput } from './class-datetime';

export function classToFormValues(gymClass: GymClass): ClassFormValues {
  return {
    name: gymClass.name,
    description: gymClass.description ?? '',
    instructorId: gymClass.instructor?.id ?? '',
    unitId: gymClass.unit.id,
    room: gymClass.room ?? '',
    date: toLocalDayKey(gymClass.startsAt),
    time: toLocalTimeInput(gymClass.startsAt),
    durationMinutes: gymClass.durationMinutes,
    capacity: gymClass.capacity,
  };
}

export function toClassPayload(values: ClassFormValues, startsAt: Date): ClassPayload {
  return {
    name: values.name,
    description: values.description === '' ? null : values.description,
    instructorId: values.instructorId === '' ? undefined : values.instructorId,
    unitId: values.unitId,
    room: values.room === '' ? null : values.room,
    startsAt: toIsoWithLocalOffset(startsAt),
    durationMinutes: values.durationMinutes,
    capacity: values.capacity,
  };
}

/**
 * Corpo do PATCH: unidade e instrutor só vão quando mudam. A API confere o vínculo do instrutor
 * com a unidade sempre que um deles vem no corpo, e a aula de um instrutor que saiu da unidade
 * precisa continuar editável. `instructorId: null` tira o instrutor.
 */
export function toClassChanges(
  values: ClassFormValues,
  startsAt: Date,
  current: Pick<GymClass, 'unit' | 'instructor'>,
): ClassChanges {
  const { unitId, instructorId, ...rest } = toClassPayload(values, startsAt);
  const keepsAssignment =
    unitId === current.unit.id && values.instructorId === (current.instructor?.id ?? '');
  return keepsAssignment ? rest : { ...rest, unitId, instructorId: instructorId ?? null };
}

// Garante `current` entre as opções: o instrutor original da aula, mesmo sem vínculo com a
// unidade, ou o escolhido enquanto a lista da unidade nova carrega.
export function instructorOptionsFor(
  instructors: readonly Instructor[],
  current: GymClass['instructor'],
): readonly Instructor[] {
  if (current === null || instructors.some((instructor) => instructor.id === current.id)) {
    return instructors;
  }
  return [...instructors, current];
}

// A lista traz só unidades ativas: a unidade (desativada) de uma aula em edição entra como opção.
export function unitOptionsFor(
  units: readonly UnitOption[],
  current: GymClass['unit'] | undefined,
): readonly UnitOption[] {
  if (current === undefined || units.some((unit) => unit.id === current.id)) {
    return units;
  }
  return [...units, current];
}

/**
 * Se o instrutor escolhido pode ficar na aula: sem instrutor, o instrutor original da aula em
 * edição, ou alguém que atua na unidade.
 */
export function isInstructorAllowed(
  selectedId: string,
  unitInstructors: readonly Instructor[],
  originalId: string | undefined,
): boolean {
  return (
    selectedId === '' ||
    selectedId === originalId ||
    unitInstructors.some((instructor) => instructor.id === selectedId)
  );
}
