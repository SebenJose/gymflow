import { describe, expect, it } from 'vitest';
import { instructorOptionsFor, isInstructorAllowed } from './class-form-values';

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
