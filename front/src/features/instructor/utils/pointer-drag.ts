import { dragTargetIndex, edgeScrollDelta, isBeyondTapSlop, isWaitingForDom } from './drag-target';

export type MoveRow = (from: number, to: number) => void;

type DragSession = {
  list: HTMLOListElement;
  row: Element;
  pointerId: number;
  current: number;
  startX: number;
  startY: number;
  // Fim de qualquer gesto; `wasTap`: soltou sem arrastar (clique simples na alça).
  onRelease: (wasTap: boolean) => void;
};

// Um arraste por vez. A captura do ponteiro fica na lista (<ol>), que não sai do DOM; a linha
// arrastada é reordenada pelo React e perderia a captura. Só eventos do ponteiro que começou
// contam, e o destino só é calculado depois que a troca anterior já apareceu no DOM.
export function runDrag(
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
      session.onRelease(false);
      return;
    }
    if (isWaitingForDom(pending, domIndex, pendingSince)) {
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
    if (isTap && isBeyondTapSlop(event, session)) {
      isTap = false;
      // Só agora é arraste: o destaque não pisca num clique simples.
      onIndex(session.current);
    }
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
    const wasTap = isTap && event.type === 'pointerup';
    session.onRelease(wasTap);
    if (wasTap) return;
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
