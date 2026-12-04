import type { GymClass } from '../schemas/class-schema';
import type { ClassFormValues } from '../schemas/class-form-schema';
import type { Instructor } from '../schemas/instructor-schema';
import type { UnitOption } from '../schemas/unit-schema';
import type { ClassPayload } from '../services/classes-staff-service';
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

// Na edição, o instrutor atual pode não estar na lista (ex.: 403 para instrutor): ele entra como opção para não sumir do select.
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
