'use client';

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { runDrag, type MoveRow } from '../utils/pointer-drag';

export type UseRowDragResult = {
  draggingIndex: number | undefined;
  startDrag: (
    event: PointerEvent<HTMLElement>,
    index: number,
    onRelease: (wasTap: boolean, wasRefused?: boolean) => void,
  ) => void;
};

export function useRowDrag(
  listRef: RefObject<HTMLOListElement | null>,
  onMove: MoveRow,
): UseRowDragResult {
  const [draggingIndex, setDraggingIndex] = useState<number | undefined>(undefined);
  const stopActive = useRef<(() => void) | undefined>(undefined);
  const moveRef = useRef(onMove);
  useEffect(() => {
    moveRef.current = onMove;
  });

  // Tela fechada no meio do arraste: solta a captura e os ouvintes.
  useEffect(() => () => stopActive.current?.(), []);

  const startDrag = (
    event: PointerEvent<HTMLElement>,
    index: number,
    onRelease: (wasTap: boolean, wasRefused?: boolean) => void,
  ): void => {
    const list = listRef.current;
    const row = event.currentTarget.closest('li');
    if (list === null || row === null || event.button !== 0 || stopActive.current) {
      // Gesto recusado: avisa o fim, para o click seguinte não ser tratado como clique novo, e
      // marca a recusa, para ninguém gravar a ordem de um arraste que ainda está em curso.
      onRelease(false, true);
      return;
    }
    event.preventDefault();
    // O preventDefault impede o foco natural; sem isto, um campo focado em outra linha perderia
    // o foco (e validaria) quando o React movesse a linha dele.
    event.currentTarget.focus({ preventScroll: true });
    try {
      stopActive.current = runDrag(
        {
          list,
          row,
          pointerId: event.pointerId,
          current: index,
          startX: event.clientX,
          startY: event.clientY,
          onRelease,
        },
        (from, to) => moveRef.current(from, to),
        (next) => {
          if (next >= 0) return setDraggingIndex(next);
          stopActive.current = undefined;
          setDraggingIndex(undefined);
        },
      );
    } catch (error) {
      // setPointerCapture lança DOMException se o ponteiro já não está ativo: não há arraste.
      if (error instanceof DOMException) {
        onRelease(false, true);
        return;
      }
      throw error;
    }
  };

  return { draggingIndex, startDrag };
}
