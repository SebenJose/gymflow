'use client';

import { useState, type PointerEvent, type RefObject } from 'react';
import { dragTargetIndex } from '../utils/drag-target';

export type UseExerciseDragResult = {
  draggingIndex: number | undefined;
  startDrag: (event: PointerEvent<HTMLElement>, index: number) => void;
};

// Arrastar pela alça com mouse, caneta ou toque. A captura do ponteiro fica na lista (<ol>), que
// não sai do DOM; a linha arrastada é reordenada pelo React e perderia a captura.
export function useExerciseDrag(
  listRef: RefObject<HTMLOListElement | null>,
  onMove: (from: number, to: number) => void,
): UseExerciseDragResult {
  const [draggingIndex, setDraggingIndex] = useState<number | undefined>(undefined);

  const startDrag = (event: PointerEvent<HTMLElement>, index: number): void => {
    const list = listRef.current;
    if (list === null || event.button !== 0) return;
    event.preventDefault();
    const { pointerId } = event;
    let current = index;
    list.setPointerCapture(pointerId);
    setDraggingIndex(index);

    const handleMove = (moveEvent: globalThis.PointerEvent): void => {
      const rows = Array.from(list.children, (row) => row.getBoundingClientRect());
      const target = dragTargetIndex(moveEvent.clientY, rows, current);
      if (target === current) return;
      onMove(current, target);
      current = target;
      setDraggingIndex(target);
    };
    const handleEnd = (): void => {
      list.removeEventListener('pointermove', handleMove);
      list.removeEventListener('pointerup', handleEnd);
      list.removeEventListener('pointercancel', handleEnd);
      if (list.hasPointerCapture(pointerId)) list.releasePointerCapture(pointerId);
      setDraggingIndex(undefined);
    };
    list.addEventListener('pointermove', handleMove);
    list.addEventListener('pointerup', handleEnd);
    list.addEventListener('pointercancel', handleEnd);
  };

  return { draggingIndex, startDrag };
}
