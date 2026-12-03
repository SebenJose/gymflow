import { describe, expect, it } from 'vitest';
import { applyOrder, moveItem } from './apply-order';

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('applyOrder', () => {
  it('reordena pelos ids', () => {
    expect(applyOrder(items, ['c', 'a', 'b']).map((item) => item.id)).toEqual(['c', 'a', 'b']);
  });

  it('mantém a lista original sem ordem ou quando ela não bate com os itens', () => {
    expect(applyOrder(items, undefined)).toBe(items);
    expect(applyOrder(items, ['a', 'b'])).toBe(items);
    expect(applyOrder(items, ['a', 'b', 'x'])).toBe(items);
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
