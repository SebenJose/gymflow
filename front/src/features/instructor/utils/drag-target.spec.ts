import { describe, expect, it } from 'vitest';
import { dragTargetIndex, isBeyondTapSlop } from './drag-target';

// Três linhas de 60 px: meios em 30, 90 e 150.
const ROWS = [
  { top: 0, height: 60 },
  { top: 60, height: 60 },
  { top: 120, height: 60 },
];

describe('dragTargetIndex', () => {
  it('fica no lugar enquanto o ponteiro não passa do meio da vizinha', () => {
    expect(dragTargetIndex(85, ROWS, 0)).toBe(0);
    expect(dragTargetIndex(35, ROWS, 1)).toBe(1);
  });

  it('desce e sobe ao passar do meio das vizinhas', () => {
    expect(dragTargetIndex(95, ROWS, 0)).toBe(1);
    expect(dragTargetIndex(25, ROWS, 2)).toBe(0);
  });

  it('prende nas pontas quando o ponteiro sai da lista', () => {
    expect(dragTargetIndex(-500, ROWS, 1)).toBe(0);
    expect(dragTargetIndex(900, ROWS, 1)).toBe(2);
  });
});

describe('isBeyondTapSlop', () => {
  const start = { startX: 100, startY: 100 };

  it('tremida pequena ainda é clique; deslocamento lateral ou vertical vira arraste', () => {
    expect(isBeyondTapSlop({ clientX: 103, clientY: 102 }, start)).toBe(false);
    expect(isBeyondTapSlop({ clientX: 140, clientY: 100 }, start)).toBe(true);
    expect(isBeyondTapSlop({ clientX: 100, clientY: 60 }, start)).toBe(true);
  });
});
