import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { z } from 'zod';
import { USER_ROLES } from '@/lib/roles';

const SESSION_STORAGE_KEY = 'gymflow.session';

const sessionUserSchema = z.object({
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
      hydrated: false,
      setSession: (token, user): void => {
        set({ token, user });
      },
      clear: (): void => {
        set({ token: null, user: null });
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
      // No cliente, getItem nunca lança: merge roda em toda hidratação e marca hydrated: true,
      // com ou sem sessão válida salva (o schema descarta o que não bate).
      merge: (persisted, current): SessionState => {
        const parsed = persistedSessionSchema.safeParse(persisted);
        return parsed.success
          ? { ...current, ...parsed.data, hydrated: true }
          : { ...current, hydrated: true };
      },
    },
  ),
);
