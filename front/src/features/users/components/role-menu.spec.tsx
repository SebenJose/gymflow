import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RoleMenu } from './role-menu';

function openMenu(): void {
  fireEvent.click(screen.getByRole('button', { name: 'Papel de Ana Lima: Aluno' }));
}

describe('RoleMenu', () => {
  it('setas só andam pelos papéis, sem escolher nenhum', () => {
    const onChange = vi.fn();
    render(<RoleMenu userName="Ana Lima" role="student" isDisabled={false} onChange={onChange} />);

    openMenu();
    const menu = screen.getByRole('menu');
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    fireEvent.keyDown(menu, { key: 'ArrowDown' });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('escolher um papel chama onChange uma vez e fecha o menu', () => {
    const onChange = vi.fn();
    render(<RoleMenu userName="Ana Lima" role="student" isDisabled={false} onChange={onChange} />);

    openMenu();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Administrador' }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('admin');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('o papel atual aparece marcado e não pode ser escolhido', () => {
    render(<RoleMenu userName="Ana Lima" role="student" isDisabled={false} onChange={vi.fn()} />);

    openMenu();

    expect(screen.getByRole('menuitem', { name: 'Aluno (atual)' }).hasAttribute('disabled')).toBe(
      true,
    );
  });
});
