import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { useSessionStore, type SessionUser } from '@/stores/session-store';
import { api } from './api-client';

const ANA: SessionUser = {
  id: '1',
  name: 'Ana',
  email: 'ana@gymflow.dev',
  role: 'student',
  avatarUrl: null,
};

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

  it('manda FormData como está, sem Content-Type JSON (o navegador põe o boundary)', async () => {
    const form = new FormData();
    form.append('file', new Blob(['x']), 'foto.png');
    await api.put('/users/me/avatar', z.unknown(), form).catch(() => undefined);

    const [, init] = vi.mocked(fetch).mock.calls[0] ?? [];
    expect(init?.body).toBe(form);
    expect(init?.headers).not.toHaveProperty('Content-Type');
  });

  it('manda objeto como JSON', async () => {
    await api.patch('/users/me', z.unknown(), { name: 'Ana' }).catch(() => undefined);

    const [, init] = vi.mocked(fetch).mock.calls[0] ?? [];
    expect(init?.body).toBe('{"name":"Ana"}');
    expect(init?.headers).toHaveProperty('Content-Type', 'application/json');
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
