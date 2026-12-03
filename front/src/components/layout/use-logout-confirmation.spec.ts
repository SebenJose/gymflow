import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLogoutConfirmation } from './use-logout-confirmation';

const { logoutMock } = vi.hoisted(() => ({ logoutMock: vi.fn(async (): Promise<void> => {}) }));

vi.mock('./use-logout', () => ({
  useLogout: (): typeof logoutMock => logoutMock,
}));

describe('useLogoutConfirmation', () => {
  beforeEach(() => {
    logoutMock.mockClear();
  });

  it('clicar em sair só abre a confirmação, sem encerrar a sessão', () => {
    const { result } = renderHook(() => useLogoutConfirmation());

    act(() => result.current.open());

    expect(result.current.isOpen).toBe(true);
    expect(logoutMock).not.toHaveBeenCalled();
  });

  it('cancelar fecha a confirmação e mantém a sessão', () => {
    const { result } = renderHook(() => useLogoutConfirmation());

    act(() => result.current.open());
    act(() => result.current.close());

    expect(result.current.isOpen).toBe(false);
    expect(logoutMock).not.toHaveBeenCalled();
  });

  it('confirmar encerra a sessão uma única vez, mesmo com clique duplo', () => {
    const { result } = renderHook(() => useLogoutConfirmation());

    act(() => result.current.open());
    act(() => result.current.confirm());
    act(() => result.current.confirm());

    expect(logoutMock).toHaveBeenCalledTimes(1);
    expect(result.current.isLoggingOut).toBe(true);
  });
});
