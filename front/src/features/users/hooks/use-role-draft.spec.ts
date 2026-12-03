import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { UserRole } from '@/lib/roles';
import { useRoleDraft } from './use-role-draft';

function keyDown(key: string): { key: string } {
  return { key };
}
function change(value: string): { target: { value: string } } {
  return { target: { value } };
}

function setup(role: UserRole = 'student') {
  const onCommit = vi.fn();
  const hook = renderHook(() => useRoleDraft(role, onCommit));
  return { onCommit, hook };
}

describe('useRoleDraft', () => {
  it('escolha com o mouse vai direto para a confirmação', () => {
    const { onCommit, hook } = setup();

    act(() => hook.result.current.onPointerDown());
    act(() => hook.result.current.onChange(change('admin')));

    expect(onCommit).toHaveBeenCalledWith('admin');
    expect(hook.result.current.value).toBe('student');
  });

  it('setas pelo teclado só mudam o rascunho, sem abrir a confirmação', () => {
    const { onCommit, hook } = setup();

    act(() => hook.result.current.onKeyDown(keyDown('ArrowDown')));
    act(() => hook.result.current.onChange(change('instructor')));
    act(() => hook.result.current.onKeyDown(keyDown('ArrowDown')));
    act(() => hook.result.current.onChange(change('admin')));

    expect(onCommit).not.toHaveBeenCalled();
    expect(hook.result.current.value).toBe('admin');
  });

  it('Enter confirma o rascunho uma vez e o select volta ao papel atual', () => {
    const { onCommit, hook } = setup();

    act(() => hook.result.current.onKeyDown(keyDown('ArrowDown')));
    act(() => hook.result.current.onChange(change('admin')));
    act(() => hook.result.current.onKeyDown(keyDown('Enter')));
    act(() => hook.result.current.onBlur());

    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith('admin');
    expect(hook.result.current.value).toBe('student');
  });

  it('sair do campo confirma o rascunho', () => {
    const { onCommit, hook } = setup();

    act(() => hook.result.current.onKeyDown(keyDown('ArrowDown')));
    act(() => hook.result.current.onChange(change('instructor')));
    act(() => hook.result.current.onBlur());

    expect(onCommit).toHaveBeenCalledWith('instructor');
  });

  it('Esc desfaz o rascunho sem confirmar', () => {
    const { onCommit, hook } = setup();

    act(() => hook.result.current.onKeyDown(keyDown('ArrowDown')));
    act(() => hook.result.current.onChange(change('admin')));
    act(() => hook.result.current.onKeyDown(keyDown('Escape')));
    act(() => hook.result.current.onBlur());

    expect(onCommit).not.toHaveBeenCalled();
    expect(hook.result.current.value).toBe('student');
  });

  it('voltar pelo teclado ao papel atual não deixa rascunho', () => {
    const { onCommit, hook } = setup();

    act(() => hook.result.current.onKeyDown(keyDown('ArrowDown')));
    act(() => hook.result.current.onChange(change('instructor')));
    act(() => hook.result.current.onKeyDown(keyDown('ArrowUp')));
    act(() => hook.result.current.onChange(change('student')));
    act(() => hook.result.current.onBlur());

    expect(onCommit).not.toHaveBeenCalled();
  });
});
