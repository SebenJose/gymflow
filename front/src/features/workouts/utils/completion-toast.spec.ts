import { describe, expect, it } from 'vitest';
import { describeRemaining } from './completion-toast';

describe('describeRemaining', () => {
  it('singular, plural e o fim da ficha', () => {
    expect(describeRemaining(5)).toBe('Faltam 5 exercícios');
    expect(describeRemaining(1)).toBe('Falta 1 exercício');
    expect(describeRemaining(0)).toBe('Ficha concluída. Bom treino!');
  });
});
