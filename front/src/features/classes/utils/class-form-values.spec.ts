import { describe, expect, it } from 'vitest';
import type { ClassFormValues } from '../schemas/class-form-schema';
import { instructorOptionsFor, isInstructorAllowed, toClassChanges } from './class-form-values';

const carla = { id: 'c', name: 'Carla Mendes' };
const rafael = { id: 'r', name: 'Rafael Souza' };

describe('isInstructorAllowed', () => {
  it('aceita sem instrutor, quem atua na unidade e o instrutor original da aula', () => {
    expect(isInstructorAllowed('', [carla], undefined)).toBe(true);
    expect(isInstructorAllowed('c', [carla], undefined)).toBe(true);
    expect(isInstructorAllowed('r', [carla], 'r')).toBe(true);
  });

  it('recusa quem não atua na unidade', () => {
    expect(isInstructorAllowed('r', [carla], undefined)).toBe(false);
    expect(isInstructorAllowed('r', [], 'c')).toBe(false);
  });
});

describe('instructorOptionsFor', () => {
  it('acrescenta o instrutor atual quando ele não está na lista', () => {
    expect(instructorOptionsFor([carla], rafael)).toEqual([carla, rafael]);
    expect(instructorOptionsFor([carla, rafael], rafael)).toEqual([carla, rafael]);
    expect(instructorOptionsFor([carla], null)).toEqual([carla]);
  });
});

describe('toClassChanges', () => {
  const values: ClassFormValues = {
    name: 'Spinning',
    description: '',
    instructorId: 'r',
    unitId: 'u1',
    room: 'Sala 2',
    date: '2026-12-07',
    time: '07:00',
    durationMinutes: 50,
    capacity: 20,
  };
  const current = { unit: { id: 'u1', name: 'Principal' }, instructor: rafael };
  const startsAt = new Date('2026-12-07T10:00:00.000Z');

  it('deixa unidade e instrutor de fora quando nenhum dos dois muda', () => {
    const changes = toClassChanges(values, startsAt, current);
    expect(changes).not.toHaveProperty('unitId');
    expect(changes).not.toHaveProperty('instructorId');
    expect(changes).toMatchObject({ name: 'Spinning', capacity: 20, room: 'Sala 2' });
  });

  it('manda os dois quando a unidade ou o instrutor mudam', () => {
    expect(toClassChanges({ ...values, unitId: 'u2' }, startsAt, current)).toMatchObject({
      unitId: 'u2',
      instructorId: 'r',
    });
    expect(toClassChanges({ ...values, instructorId: 'c' }, startsAt, current)).toMatchObject({
      unitId: 'u1',
      instructorId: 'c',
    });
  });

  it('"Sem instrutor" tira o instrutor com null', () => {
    expect(toClassChanges({ ...values, instructorId: '' }, startsAt, current)).toMatchObject({
      instructorId: null,
    });
  });
});
