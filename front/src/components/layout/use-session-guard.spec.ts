import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from '@/stores/toast-store';
import { useSessionStore, type SessionUser } from '@/stores/session-store';
import { FORBIDDEN_MESSAGE, useSessionGuard } from './use-session-guard';

const { replaceMock } = vi.hoisted(() => ({ replaceMock: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: (): { replace: typeof replaceMock } => ({ replace: replaceMock }),
}));

vi.mock('@/stores/toast-store', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const ANA: SessionUser = {
  id: '1',
  name: 'Ana',
  email: 'ana@gymflow.dev',
  role: 'student',
  avatarUrl: null,
};
const CARLA: SessionUser = {
  id: '2',
  name: 'Carla',
  email: 'carla@gymflow.dev',
  role: 'instructor',
  avatarUrl: null,
};
const ADMIN: SessionUser = {
  id: '3',
  name: 'Admin',
  email: 'admin@gymflow.dev',
  role: 'admin',
  avatarUrl: null,
};

const STAFF_ROUTE = ['instructor', 'admin'] as const;
const ADMIN_ROUTE = ['admin'] as const;

function signIn(user: SessionUser): void {
  useSessionStore.setState({ user, status: 'signed-in' });
}

describe('useSessionGuard', () => {
  beforeEach(() => {
    replaceMock.mockClear();
    vi.mocked(toast.error).mockClear();
    useSessionStore.setState({ user: null, status: 'unknown', sessionVersion: 0 });
  });

  it('aluno em rota de admin volta ao início do aluno com um aviso', () => {
    signIn(ANA);

    const { result } = renderHook(() => useSessionGuard(ADMIN_ROUTE));

    expect(replaceMock).toHaveBeenCalledWith('/inicio');
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith(FORBIDDEN_MESSAGE);
    expect(result.current).toEqual({ status: 'checking' });
  });

  it('instrutor em rota de admin volta ao início do instrutor', () => {
    signIn(CARLA);

    renderHook(() => useSessionGuard(ADMIN_ROUTE));

    expect(replaceMock).toHaveBeenCalledWith('/instrutor/alunos');
  });

  it('admin em rota de aluno volta ao início do admin', () => {
    signIn(ADMIN);

    renderHook(() => useSessionGuard(['student']));

    expect(replaceMock).toHaveBeenCalledWith('/admin');
  });

  it('avisa uma única vez mesmo com re-renderização', () => {
    signIn(ANA);

    const { rerender } = renderHook(() => useSessionGuard(ADMIN_ROUTE));
    rerender();
    rerender();

    expect(toast.error).toHaveBeenCalledTimes(1);
  });

  it('sem sessão vai ao login, sem aviso', () => {
    useSessionStore.setState({ user: null, status: 'signed-out' });

    renderHook(() => useSessionGuard(ADMIN_ROUTE));

    expect(replaceMock).toHaveBeenCalledWith('/login');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('papel permitido libera a rota sem redirecionar nem avisar', () => {
    signIn(CARLA);

    const { result } = renderHook(() => useSessionGuard(STAFF_ROUTE));

    expect(replaceMock).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    expect(result.current).toEqual({ status: 'authorized', user: CARLA });
  });

  it('enquanto a sessão não foi confirmada, não libera nada nem redireciona', () => {
    const { result } = renderHook(() => useSessionGuard(ADMIN_ROUTE));

    expect(replaceMock).not.toHaveBeenCalled();
    expect(result.current).toEqual({ status: 'checking' });
  });
});
