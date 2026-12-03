'use client';

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { dragTargetIndex } from '../utils/drag-target';

export type UseExerciseDragResult = {
  draggingIndex: number | undefined;
  startDrag: (event: PointerEvent<HTMLElement>, index: number, onTap: () => void) => void;
};

type MoveRow = (from: number, to: number) => void;

// Perto da borda da tela, a página rola sozinha para o arraste alcançar linhas fora da vista
// (no toque a alça bloqueia a rolagem do navegador).
const EDGE_PX = 64;
// Embaixo a faixa é maior: no celular a barra de navegação fixa cobre os últimos ~64 px.
const BOTTOM_EDGE_PX = 140;
const SCROLL_STEP_PX = 12;
// Espera pela troca no DOM. Passado isso a lista mudou por fora: vale o índice do DOM, sem
// repetir o movimento (o arraste continua).
const MAX_PENDING_MS = 1000;
// Até esse deslocamento, soltar conta como clique na alça, não como arraste.
const TAP_SLOP_PX = 6;

// Só rola se ainda houver lista escondida além daquela borda.
function edgeScrollDelta(clientY: number, list: Element): number {
  const { top, bottom } = list.getBoundingClientRect();
  if (clientY < EDGE_PX && top < 0) return -SCROLL_STEP_PX;
  if (clientY > window.innerHeight - BOTTOM_EDGE_PX && bottom > window.innerHeight) {
    return SCROLL_STEP_PX;
  }
  return 0;
}

type DragSession = {
  list: HTMLOListElement;
  row: Element;
  pointerId: number;
  current: number;
  startY: number;
  onTap: () => void;
};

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
  let pending: number | undefined;
  let pendingSince = 0;
  // Último índice destacado na tela (pode adiantar o DOM enquanto a troca não aparece).
  let highlighted = session.current;

  const step = (): void => {
    // O índice vem do DOM a cada quadro: outra linha pode ser removida no meio do arraste.
    const domIndex = Array.prototype.indexOf.call(list.children, row);
    if (domIndex < 0) {
      stop();
      onIndex(-1);
      return;
    }
    // Espera a troca anterior aparecer no DOM antes de medir de novo.
    // Sem a troca no DOM, medir de novo repetiria o movimento sobre o estado já mudado.
    if (
      pending !== undefined &&
      domIndex !== pending &&
      performance.now() - pendingSince < MAX_PENDING_MS
    ) {
      frame = requestAnimationFrame(step);
      return;
    }
    pending = undefined;
    if (domIndex !== highlighted) {
      highlighted = domIndex;
      onIndex(domIndex);
    }
    session.current = domIndex;
    if (lastY !== undefined) {
      const rows = Array.from(list.children, (child) => child.getBoundingClientRect());
      const target = dragTargetIndex(lastY, rows, session.current);
      if (target !== session.current) {
        onMove(session.current, target);
        pending = target;
        highlighted = target;
        pendingSince = performance.now();
        onIndex(target);
      }
      window.scrollBy(0, edgeScrollDelta(lastY, list));
    }
    frame = requestAnimationFrame(step);
  };
  let isTap = true;
  const handleMove = (event: globalThis.PointerEvent): void => {
    if (event.pointerId !== pointerId) return;
    if (Math.abs(event.clientY - session.startY) > TAP_SLOP_PX) isTap = false;
    // Enquanto pode ser um clique, nada se move.
    if (!isTap) lastY = event.clientY;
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
    // lostpointercapture borbulha: só a perda da captura da própria lista encerra o arraste.
    if (event.type === 'lostpointercapture' && event.target !== list) return;
    stop();
    onIndex(-1);
    if (isTap && event.type === 'pointerup') {
      session.onTap();
      return;
    }
    // O React move a própria linha arrastada no DOM, e o foco cai no body: devolve à alça.
    row.querySelector<HTMLElement>('[data-drag-handle]')?.focus({ preventScroll: true });
  }

  // Lança se o ponteiro já não está ativo: quem chama não marca a linha nesse caso.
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

  const startDrag = (event: PointerEvent<HTMLElement>, index: number, onTap: () => void): void => {
    const list = listRef.current;
    const row = event.currentTarget.closest('li');
    if (list === null || row === null || event.button !== 0 || stopActive.current) return;
    event.preventDefault();
    // O preventDefault impede o foco natural; sem isto, um campo focado em outra linha perderia
    // o foco (e validaria) quando o React movesse a linha dele.
    event.currentTarget.focus({ preventScroll: true });
    try {
      stopActive.current = runDrag(
        { list, row, pointerId: event.pointerId, current: index, startY: event.clientY, onTap },
        (from, to) => moveRef.current(from, to),
        (next) => {
          if (next >= 0) return setDraggingIndex(next);
          stopActive.current = undefined;
          setDraggingIndex(undefined);
        },
      );
    } catch (error) {
      // setPointerCapture lança DOMException se o ponteiro já não está ativo: não há arraste.
      if (error instanceof DOMException) return;
      throw error;
    }
    setDraggingIndex(index);
  };

  return { draggingIndex, startDrag };
}
