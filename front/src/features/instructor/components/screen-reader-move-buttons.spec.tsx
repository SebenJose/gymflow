import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ScreenReaderMoveButtons } from './screen-reader-move-buttons';

describe('ScreenReaderMoveButtons', () => {
  it('sobe e desce o exercício do meio, fora da ordem do Tab', () => {
    const onMove = vi.fn();
    render(<ScreenReaderMoveButtons index={1} count={3} onMove={onMove} />);

    fireEvent.click(screen.getByRole('button', { name: 'Subir exercício 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Descer exercício 2' }));

    expect(onMove.mock.calls).toEqual([
      [0, 'up'],
      [2, 'down'],
    ]);
    for (const button of screen.getAllByRole('button')) {
      expect(button.tabIndex).toBe(-1);
    }
  });

  it('não oferece subir no primeiro nem descer no último', () => {
    const { rerender } = render(<ScreenReaderMoveButtons index={0} count={2} onMove={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /Subir/ })).toBeNull();

    rerender(<ScreenReaderMoveButtons index={1} count={2} onMove={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /Descer/ })).toBeNull();
  });
});
