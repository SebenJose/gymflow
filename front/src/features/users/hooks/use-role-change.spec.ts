import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ManagedUser } from '../schemas/managed-user-schema';
import { useRoleChange } from './use-role-change';

const { updateUserMock, toastSuccessMock } = vi.hoisted(() => ({
  updateUserMock: vi.fn(),
  toastSuccessMock: vi.fn(),
}));

vi.mock('../services/users-admin-service', () => ({ updateUser: updateUserMock }));
vi.mock('@/stores/toast-store', () => ({ toast: { success: toastSuccessMock } }));

const student: ManagedUser = {
  id: 'u1',
  name: 'Maria Lopes',
  email: 'maria@gymflow.dev',
  role: 'student',
  isActive: true,
  createdAt: '2026-01-10T12:00:00.000Z',
};

describe('useRoleChange', () => {
  beforeEach(() => {
    updateUserMock.mockReset();
    toastSuccessMock.mockReset();
  });

  it('escolher outro papel só abre a confirmação, sem salvar', () => {
    const { result } = renderHook(() => useRoleChange(vi.fn()));

    act(() => result.current.requestRoleChange(student, 'admin'));

    expect(result.current.isOpen).toBe(true);
    expect(result.current.request).toEqual({ user: student, role: 'admin' });
    expect(updateUserMock).not.toHaveBeenCalled();
  });

  it('escolher o mesmo papel não abre a confirmação', () => {
    const { result } = renderHook(() => useRoleChange(vi.fn()));

    act(() => result.current.requestRoleChange(student, 'student'));

    expect(result.current.isOpen).toBe(false);
  });

  it('voltar fecha sem salvar', () => {
    const { result } = renderHook(() => useRoleChange(vi.fn()));

    act(() => result.current.requestRoleChange(student, 'admin'));
    act(() => result.current.close());

    expect(result.current.isOpen).toBe(false);
    expect(updateUserMock).not.toHaveBeenCalled();
  });

  it('confirmar salva o papel uma única vez, fecha e recarrega a lista', async () => {
    updateUserMock.mockResolvedValue({ ...student, role: 'admin' });
    const onChanged = vi.fn();
    const { result } = renderHook(() => useRoleChange(onChanged));

    act(() => result.current.requestRoleChange(student, 'admin'));
    await act(async () => {
      await Promise.all([result.current.confirm(), result.current.confirm()]);
    });

    expect(updateUserMock).toHaveBeenCalledTimes(1);
    expect(updateUserMock).toHaveBeenCalledWith('u1', { role: 'admin' });
    expect(toastSuccessMock).toHaveBeenCalledWith(
      'Papel atualizado',
      'Maria Lopes agora é Administrador.',
    );
    expect(result.current.isOpen).toBe(false);
    expect(onChanged).toHaveBeenCalledTimes(1);
  });

  it('falha ao salvar mantém o diálogo aberto com o erro', async () => {
    updateUserMock.mockRejectedValue(new Error('falhou'));
    const onChanged = vi.fn();
    const { result } = renderHook(() => useRoleChange(onChanged));

    act(() => result.current.requestRoleChange(student, 'admin'));
    await act(async () => {
      await result.current.confirm();
    });

    expect(result.current.isOpen).toBe(true);
    expect(result.current.error).toBeDefined();
    expect(onChanged).not.toHaveBeenCalled();
  });
});
