import { create } from 'zustand';
import { z } from 'zod';
import { USER_ROLES } from '@/lib/roles';

// Chave em que a versão antiga guardava o JWT. Não é mais lida: só é apagada, para o token
// não sobrar no navegador depois da troca para o cookie httpOnly.
const LEGACY_TOKEN_STORAGE_KEY = 'gymflow.session';
const SESSION_CHANNEL_NAME = 'gymflow.session';

export const sessionUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
  // Caminho da foto na API; null = sem foto (o avatar mostra as iniciais).
  avatarUrl: z.string().nullable(),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;

// 'unknown': ainda não confirmado pelo servidor. O cookie é httpOnly, então só GET /users/me
// diz se a sessão existe; nada é guardado no navegador para dizer isso antes.
export type SessionStatus = 'unknown' | 'signed-in' | 'signed-out';

const sessionMessageSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('signed-in') }),
  z.object({ type: z.literal('signed-out') }),
  z.object({ type: z.literal('user-updated'), user: sessionUserSchema }),
]);

type SessionMessage = z.infer<typeof sessionMessageSchema>;

type SessionState = {
  user: SessionUser | null;
  status: SessionStatus;
  // Sobe a cada troca de sessão (entrar, sair, ou mudança vinda de outra aba). Uma requisição
  // guarda a versão de quando saiu: se ela mudou, um 401 dessa requisição é de sessão antiga.
  sessionVersion: number;
  signIn: (user: SessionUser) => void;
  signOut: () => void;
  // Só para a confirmação do GET /users/me: não troca de sessão, então não sobe a versão.
  confirmSession: (user: SessionUser) => void;
  setUser: (user: SessionUser) => void;
};

type SessionChange = Pick<SessionState, 'user' | 'status'>;

function nextSession(
  current: Pick<SessionState, 'sessionVersion'>,
  change: SessionChange,
): Partial<SessionState> {
  return { ...change, sessionVersion: current.sessionVersion + 1 };
}

export const useSessionStore = create<SessionState>()((set, get) => ({
  user: null,
  status: 'unknown',
  sessionVersion: 0,
  signIn: (user): void => {
    set((state) => nextSession(state, { user, status: 'signed-in' }));
    publish({ type: 'signed-in' });
  },
  signOut: (): void => {
    set((state) => nextSession(state, { user: null, status: 'signed-out' }));
    publish({ type: 'signed-out' });
  },
  confirmSession: (user): void => {
    // Se a sessão mudou enquanto o GET /users/me voava (logout), a resposta antiga não vale.
    if (get().status !== 'unknown') return;
    set({ user, status: 'signed-in' });
  },
  setUser: (user): void => {
    if (get().status !== 'signed-in') return;
    set({ user });
    publish({ type: 'user-updated', user });
  },
}));

// Outra aba trocou a sessão: a mudança sobe a versão para invalidar 401 em voo desta aba.
// Entrar em outra aba não traz o usuário: a aba revalida com o servidor.
function applyRemoteMessage(message: SessionMessage): void {
  switch (message.type) {
    case 'signed-in':
      useSessionStore.setState((state) => nextSession(state, { user: null, status: 'unknown' }));
      return;
    case 'signed-out':
      useSessionStore.setState((state) => nextSession(state, { user: null, status: 'signed-out' }));
      return;
    case 'user-updated':
      if (useSessionStore.getState().status === 'signed-in') {
        useSessionStore.setState({ user: message.user });
      }
      return;
  }
}

function openSessionChannel(): BroadcastChannel | undefined {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return undefined;
  const sessionChannel = new BroadcastChannel(SESSION_CHANNEL_NAME);
  sessionChannel.onmessage = (event: MessageEvent<unknown>): void => {
    const parsed = sessionMessageSchema.safeParse(event.data);
    if (parsed.success) applyRemoteMessage(parsed.data);
  };
  return sessionChannel;
}

const sessionChannel = openSessionChannel();

function publish(message: SessionMessage): void {
  sessionChannel?.postMessage(message);
}

/**
 * Encerra a sessão só se ela ainda é a da requisição. Um 401 atrasado de uma sessão anterior
 * (ex.: logout e login enquanto a requisição voava) não pode deslogar a sessão nova.
 */
export function endSessionIfCurrent(requestVersion: number): void {
  const { status, sessionVersion, signOut } = useSessionStore.getState();
  if (status === 'signed-out' || sessionVersion !== requestVersion) return;
  signOut();
}

/** Apaga a chave antiga do JWT. Só remove: nada é lido dela. */
export function removeLegacyToken(storage: Pick<Storage, 'removeItem'>): void {
  storage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
}

if (typeof window !== 'undefined') {
  try {
    removeLegacyToken(window.localStorage);
  } catch {
    // localStorage bloqueado pelo navegador: não há token salvo para apagar.
  }
}
