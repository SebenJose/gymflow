import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { PageHeader } from './page-header';

describe('PageHeader', () => {
  it('renderiza o título em um h1', () => {
    render(<PageHeader title="Meus treinos" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Meus treinos' })).toBeTruthy();
  });

  it('mostra o subtítulo e as ações só quando recebidos', () => {
    const { container, rerender } = render(<PageHeader title="Alunos" />);
    expect(container.querySelector('p')).toBeNull();
    expect(container.querySelector('div.flex-wrap')).toBeNull();

    rerender(
      <PageHeader
        title="Alunos"
        subtitle="4 alunos acompanhados"
        actions={<button>Novo</button>}
      />,
    );
    expect(screen.getByText('4 alunos acompanhados').tagName).toBe('P');
    expect(screen.getByRole('button', { name: 'Novo' })).toBeTruthy();
  });

  it('entrega o h1 ao titleRef e só então o torna focável', () => {
    const ref = createRef<HTMLHeadingElement>();
    render(<PageHeader title="Fichas de Ana" titleRef={ref} />);
    expect(ref.current).toBe(screen.getByRole('heading', { level: 1 }));
    expect(ref.current?.tabIndex).toBe(-1);
  });

  it('não torna o h1 focável sem titleRef', () => {
    render(<PageHeader title="Meus treinos" />);
    expect(screen.getByRole('heading', { level: 1 }).hasAttribute('tabindex')).toBe(false);
  });
});
