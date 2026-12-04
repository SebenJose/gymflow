import { describe, expect, it } from 'vitest';
import type { Unit } from '../schemas/unit-schema';
import { instructorUnitChoices, toggledSelection, unitCountLabel } from './instructor-unit-choices';

function unit(id: string, isActive: boolean): Unit {
  return { id, name: id, address: null, isActive, isDefault: false };
}

describe('instructorUnitChoices', () => {
  const units = [unit('ativa', true), unit('desativada', false), unit('antiga', false)];

  it('mostra as ativas e esconde as desativadas sem vínculo', () => {
    expect(instructorUnitChoices(units, new Set()).map(({ id }) => id)).toEqual(['ativa']);
  });

  it('mantém a desativada em que o instrutor já atua', () => {
    const ids = instructorUnitChoices(units, new Set(['antiga'])).map(({ id }) => id);
    expect(ids).toEqual(['ativa', 'antiga']);
  });
});

describe('toggledSelection', () => {
  it('desmarca o que estava marcado e marca o que não estava', () => {
    const result = toggledSelection(new Set(['a', 'b']), new Set(['b', 'c']));
    expect([...result].sort()).toEqual(['a', 'c']);
  });

  it('trocar duas vezes volta ao vínculo carregado', () => {
    const once = toggledSelection(new Set(), new Set(['a']));
    expect(toggledSelection(once, new Set(['a'])).size).toBe(0);
  });
});

describe('unitCountLabel', () => {
  it('flexiona a contagem', () => {
    expect([0, 1, 3].map(unitCountLabel)).toEqual(['nenhuma unidade', '1 unidade', '3 unidades']);
  });
});
