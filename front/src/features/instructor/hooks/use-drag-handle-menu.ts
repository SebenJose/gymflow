'use client';

import { useRef, useState, type RefObject } from 'react';

// Janela em que um click de ponteiro é o eco de um gesto já tratado pelo arraste (alguns
// navegadores mandam esse click ao botão, outros à lista que tinha a captura).
const CLICK_AFTER_GESTURE_MS = 300;

// Genérico no evento: o hook só o repassa ao arraste.
type StartDrag<E> = (event: E, onRelease: (wasTap: boolean) => void) => void;

// `detail` 0: click sem ponteiro (teclado, voz, tecnologia assistiva).
type ClickLike = { detail: number };

export type UseDragHandleMenuResult<E> = {
  isOpen: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  close: (returnFocus: boolean) => void;
  onPointerDown: (event: E) => void;
  onClick: (event: ClickLike) => void;
};

/**
 * Menu "Mover" da alça: abre num clique simples (soltar sem arrastar), por teclado ou por
 * tecnologia assistiva; arrastar fecha e não abre. O click que segue um gesto de ponteiro é
 * ignorado, já que o arraste tratou o gesto.
 */
export function useDragHandleMenu<E>(startDrag: StartDrag<E>): UseDragHandleMenuResult<E> {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const lastGestureEndAt = useRef(Number.NEGATIVE_INFINITY);
  const wasOpenOnPress = useRef(false);

  const close = (returnFocus: boolean): void => {
    setIsOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const onPointerDown = (event: E): void => {
    // Fecha ao pressionar: se virar arraste, o menu não vai junto com a linha.
    wasOpenOnPress.current = isOpen;
    setIsOpen(false);
    startDrag(event, (wasTap) => {
      lastGestureEndAt.current = performance.now();
      if (wasTap) setIsOpen(!wasOpenOnPress.current);
    });
  };

  const onClick = (event: ClickLike): void => {
    const isPointerClick = event.detail > 0;
    if (isPointerClick && performance.now() - lastGestureEndAt.current < CLICK_AFTER_GESTURE_MS) {
      return;
    }
    setIsOpen((open) => !open);
  };

  return { isOpen, triggerRef, close, onPointerDown, onClick };
}
