import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useDragHandleMenu, type UseDragHandleMenuResult } from './use-drag-handle-menu';

// O hook só repassa o pointerdown ao arraste e só lê `detail` do click.
const pointerDown = { pointerId: 1 };
const click = (detail: number): { detail: number } => ({ detail });

function setup(): {
  result: { current: UseDragHandleMenuResult<typeof pointerDown> };
  release: (wasTap: boolean) => void;
} {
  let onRelease: (wasTap: boolean) => void = () => undefined;
  const startDrag = vi.fn((_event: typeof pointerDown, callback: (wasTap: boolean) => void) => {
    onRelease = callback;
  });
  const { result } = renderHook(() => useDragHandleMenu(startDrag));
  return { result, release: (wasTap) => onRelease(wasTap) };
}

describe('useDragHandleMenu', () => {
  it('clique simples abre; o click-eco do gesto não fecha de novo', () => {
    const { result, release } = setup();

    act(() => result.current.onPointerDown(pointerDown));
    act(() => release(true));
    act(() => result.current.onClick(click(1)));

    expect(result.current.isOpen).toBe(true);
  });

  it('arrastar não abre, e o click que vem depois do arraste é ignorado', () => {
    const { result, release } = setup();

    act(() => result.current.onPointerDown(pointerDown));
    act(() => release(false));
    act(() => result.current.onClick(click(1)));

    expect(result.current.isOpen).toBe(false);
  });

  it('clique sem ponteiro (teclado ou tecnologia assistiva) alterna o menu', () => {
    const { result } = setup();

    act(() => result.current.onClick(click(0)));
    expect(result.current.isOpen).toBe(true);
    act(() => result.current.onClick(click(0)));
    expect(result.current.isOpen).toBe(false);
  });

  it('pressionar com o menu aberto fecha, e o clique simples não reabre', () => {
    const { result, release } = setup();
    act(() => result.current.onClick(click(0)));

    act(() => result.current.onPointerDown(pointerDown));
    act(() => release(true));

    expect(result.current.isOpen).toBe(false);
  });
});
