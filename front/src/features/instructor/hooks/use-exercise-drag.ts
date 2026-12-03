'use client';

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { dragTargetIndex } from '../utils/drag-target';

export type UseExerciseDragResult = {
  draggingIndex: number | undefined;
  startDrag: (event: PointerEvent<HTMLElement>, index: number) => void;
};

type MoveRow = (from: number, to: number) => void;

// Perto da borda da tela, a página rola sozinha para o arraste alcançar linhas fora da vista
// (no toque a alça bloqueia a rolagem do navegador).
const EDGE_PX = 64;
const SCROLL_STEP_PX = 12;

function edgeScrollDelta(clientY: number): number {
  if (clientY < EDGE_PX) return -SCROLL_STEP_PX;
  if (clientY > window.innerHeight - EDGE_PX) return SCROLL_STEP_PX;
  return 0;
}

type DragSession = { list: HTMLOListElement; row: Element; pointerId: number; current: number };

// Um arraste por vez. A captura do ponteiro fica na lista (<ol>), que não sai do DOM; a linha
// arrastada é reordenada pelo React e perderia a captura. Só eventos do ponteiro que começou
// contam, e o destino só é calculado depois que a troca anterior já apareceu no DOM.
function runDrag(
  session: DragSession,
  onMove: MoveRow,
  onIndex: (index: number) => void,
): () => void {
  const { list, row, pointerId } = session;
  let lastY: number | undefined;
  let frame = 0;

  const step = (): void => {
    if (lastY !== undefined && list.children[session.current] === row) {
      const rows = Array.from(list.children, (child) => child.getBoundingClientRect());
      const target = dragTargetIndex(lastY, rows, session.current);
      if (target !== session.current) {
        onMove(session.current, target);
        session.current = target;
        onIndex(target);
      }
    }
    if (lastY !== undefined) window.scrollBy(0, edgeScrollDelta(lastY));
    frame = requestAnimationFrame(step);
  };
  const handleMove = (event: globalThis.PointerEvent): void => {
    if (event.pointerId === pointerId) lastY = event.clientY;
  };
  const stop = (): void => {
    cancelAnimationFrame(frame);
    list.removeEventListener('pointermove', handleMove);
    list.removeEventListener('pointerup', handleEnd);
    list.removeEventListener('pointercancel', handleEnd);
    list.removeEventListener('lostpointercapture', handleEnd);
    if (list.hasPointerCapture(pointerId)) list.releasePointerCapture(pointerId);
  };
  function handleEnd(event: globalThis.PointerEvent): void {
    if (event.pointerId !== pointerId) return;
    stop();
    onIndex(-1);
  }

  list.setPointerCapture(pointerId);
  list.addEventListener('pointermove', handleMove);
  list.addEventListener('pointerup', handleEnd);
  list.addEventListener('pointercancel', handleEnd);
  list.addEventListener('lostpointercapture', handleEnd);
  frame = requestAnimationFrame(step);
  return stop;
}

export function useExerciseDrag(
  listRef: RefObject<HTMLOListElement | null>,
  onMove: MoveRow,
): UseExerciseDragResult {
  const [draggingIndex, setDraggingIndex] = useState<number | undefined>(undefined);
  const stopActive = useRef<(() => void) | undefined>(undefined);
  const moveRef = useRef(onMove);
  useEffect(() => {
    moveRef.current = onMove;
  });

  // Tela fechada no meio do arraste: solta a captura e os ouvintes.
  useEffect(() => () => stopActive.current?.(), []);

  const startDrag = (event: PointerEvent<HTMLElement>, index: number): void => {
    const list = listRef.current;
    const row = event.currentTarget.closest('li');
    if (list === null || row === null || event.button !== 0 || stopActive.current) return;
    event.preventDefault();
    setDraggingIndex(index);
    stopActive.current = runDrag(
      { list, row, pointerId: event.pointerId, current: index },
      (from, to) => moveRef.current(from, to),
      (next) => {
        if (next >= 0) return setDraggingIndex(next);
        stopActive.current = undefined;
        setDraggingIndex(undefined);
      },
    );
  };

  return { draggingIndex, startDrag };
}
