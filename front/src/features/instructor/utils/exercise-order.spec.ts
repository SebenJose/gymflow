import { describe, expect, it } from 'vitest';
import { isSameOrder, nextExerciseOrder } from './exercise-order';

describe('nextExerciseOrder', () => {
  it('segue a ordem das linhas do formulário', () => {
    expect(nextExerciseOrder(['e3', 'e1', 'e2'], ['e1', 'e2', 'e3'])).toEqual(['e3', 'e1', 'e2']);
  });

  it('mantém no fim os exercícios do servidor que o formulário não conhece', () => {
    expect(nextExerciseOrder(['e2', 'e1'], ['e1', 'x9', 'e2'])).toEqual(['e2', 'e1', 'x9']);
  });
});

describe('isSameOrder', () => {
  it('compara posição a posição', () => {
    expect(isSameOrder(['e1', 'e2'], ['e1', 'e2'])).toBe(true);
    expect(isSameOrder(['e2', 'e1'], ['e1', 'e2'])).toBe(false);
    expect(isSameOrder(['e1'], ['e1', 'e2'])).toBe(false);
  });
});
