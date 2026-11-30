import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { z } from 'zod';
import { USER_ROLES } from '@/lib/roles';

const SESSION_STORAGE_KEY = 'gymflow.session';

export const sessionUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;

const persistedSessionSchema = z.object({
  token: z.string(),
  user: sessionUserSchema,
});

type SessionState = {
  token: string | null;
  user: SessionUser | null;
  // Token que o servidor confirmou nesta aba (login, cadastro ou GET /users/me). Fica só em
  // memória: uma sessão salva no localStorage não é confiável até ser validada.
  validatedToken: string | null;
  hydrated: boolean;
  setSession: (token: string, user: SessionUser) => void;
  clear: () => void;
};

// Nunca lança: falhas de acesso ao localStorage (desabilitado, quota, JSON corrompido)
// viram "sem sessão". Se o zustand recebesse uma exceção, hydrated ficaria false para sempre.
const browserStorage: StateStorage = {
  getItem: (name): string | null => {
    try {
      const raw = localStorage.getItem(name);
      if (raw === null) return null;
      // Parseia aqui para descartar JSON corrompido antes do zustand, que lançaria.
      JSON.parse(raw);
      return raw;
    } catch {
      return null;
    }
  },
  setItem: (name, value): void => {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Sem persistência a sessão vale só na aba atual; não deve derrubar a ação do usuário.
    }
  },
  removeItem: (name): void => {
    try {
      localStorage.removeItem(name);
    } catch {
      // Mesmo caso de setItem: falha ao remover não pode lançar.
    }
  },
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set): SessionState => ({
      token: null,
      user: null,
      validatedToken: null,
      hydrated: false,
      // Chamado pelo login/cadastro (resposta recém-emitida) e pela validação com /users/me.
      setSession: (token, user): void => {
        set({ token, user, validatedToken: token });
      },
      clear: (): void => {
        set({ token: null, user: null, validatedToken: null });
      },
    }),
    {
      name: SESSION_STORAGE_KEY,
      // Sem window (SSR) o getStorage lança e o zustand devolve storage undefined:
      // o servidor não hidrata e o snapshot inicial segue com hydrated: false.
      storage: createJSONStorage(() => {
        if (typeof window === 'undefined') throw new Error('localStorage indisponível no servidor');
        return browserStorage;
      }),
      partialize: (state) => ({ token: state.token, user: state.user }),
      // No cliente, getItem nunca lança: merge roda em toda hidratação (e em rehydrate, ao
      // trocar de aba) e marca hydrated: true. Sem sessão válida salva, limpa token e user:
      // um "Sair" em outra aba chega aqui como token null, que o schema rejeita.
      merge: (persisted, current): SessionState => {
        const parsed = persistedSessionSchema.safeParse(persisted);
        if (!parsed.success) {
          return { ...current, token: null, user: null, validatedToken: null, hydrated: true };
        }
        // Só mantém a validação se o token é o mesmo: outro token precisa ser checado de novo.
        const isSameToken = parsed.data.token === current.token;
        return {
          ...current,
          ...parsed.data,
          validatedToken: isSameToken ? current.validatedToken : null,
          hydrated: true,
        };
      },
    },
  ),
);

// Outra aba mudou a sessão (login, logout ou limpeza do storage): relê o localStorage.
// clear() do storage chega com key null e também precisa reler.
export function subscribeToSessionStorage(): () => void {
  function handleStorage(event: StorageEvent): void {
    if (event.key === null || event.key === SESSION_STORAGE_KEY) {
      void useSessionStore.persist.rehydrate();
    }
  }
  window.addEventListener('storage', handleStorage);
  return (): void => {
    window.removeEventListener('storage', handleStorage);
  };
}
