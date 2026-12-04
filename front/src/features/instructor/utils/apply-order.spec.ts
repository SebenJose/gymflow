import { describe, expect, it } from 'vitest';
import { applyOrder, keepExisting, moveItem } from './apply-order';

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('applyOrder', () => {
  it('reordena pelos ids', () => {
    expect(applyOrder(items, ['c', 'a', 'b']).map((item) => item.id)).toEqual(['c', 'a', 'b']);
  });

  it('sem ordem, mantém a lista original', () => {
    expect(applyOrder(items, undefined)).toBe(items);
  });

  it('ignora ids excluídos e põe no fim os itens que a ordem não conhece', () => {
    const ids = (list: readonly { id: string }[]): string[] => list.map((item) => item.id);
    expect(ids(applyOrder(items, ['c', 'x', 'a']))).toEqual(['c', 'a', 'b']);
    expect(ids(applyOrder([{ id: 'a' }, { id: 'b' }], ['b', 'c', 'a']))).toEqual(['b', 'a']);
  });
});

describe('keepExisting', () => {
  it('tira os ids que não estão mais na lista', () => {
    expect(keepExisting(['c', 'x', 'a'], items)).toEqual(['c', 'a']);
  });
});

describe('moveItem', () => {
  it('leva o item para a nova posição sem mudar a lista original', () => {
    const ids = ['a', 'b', 'c'];
    expect(moveItem(ids, 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(ids, 2, 0)).toEqual(['c', 'a', 'b']);
    expect(ids).toEqual(['a', 'b', 'c']);
  });
});
