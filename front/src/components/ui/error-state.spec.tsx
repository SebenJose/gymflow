import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorState } from './error-state';

describe('ErrorState', () => {
  it('mostra a mensagem de erro recebida', () => {
    render(<ErrorState message="Falha ao carregar alunos" onRetry={vi.fn()} />);
    expect(screen.getByRole('alert').textContent).toContain('Falha ao carregar alunos');
  });

  it('chama onRetry ao clicar em "Tentar de novo"', () => {
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
