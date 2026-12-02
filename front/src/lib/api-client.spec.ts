import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { useSessionStore, type SessionUser } from '@/stores/session-store';
import { api } from './api-client';

const ANA: SessionUser = { id: '1', name: 'Ana', email: 'ana@gymflow.dev', role: 'student' };

function unauthorizedResponse(): Response {
  return new Response(JSON.stringify({ success: false, error: { message: 'Não autorizado' } }), {
    status: 401,
  });
}

describe('api-client', () => {
  beforeEach(() => {
    useSessionStore.setState({ user: ANA, status: 'signed-in', sessionVersion: 1 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(unauthorizedResponse()));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('envia o cookie de sessão e nunca o cabeçalho Authorization', async () => {
    await api.get('/users/me', z.unknown()).catch(() => undefined);

    const [, init] = vi.mocked(fetch).mock.calls[0] ?? [];
    expect(init?.credentials).toBe('include');
    expect(init?.headers).not.toHaveProperty('Authorization');
  });

  it('encerra a sessão quando uma rota privada responde 401', async () => {
    await api.get('/users/me', z.unknown()).catch(() => undefined);

    expect(useSessionStore.getState().status).toBe('signed-out');
  });

  it('não encerra a sessão quando o login responde 401 (senha errada)', async () => {
    await api.post('/auth/login', z.unknown(), {}).catch(() => undefined);

    expect(useSessionStore.getState().status).toBe('signed-in');
    expect(useSessionStore.getState().user).toEqual(ANA);
  });
});
