import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  endSessionIfCurrent,
  removeLegacyToken,
  useSessionStore,
  type SessionUser,
} from './session-store';

const ANA: SessionUser = {
  id: '1',
  name: 'Ana',
  email: 'ana@gymflow.dev',
  role: 'student',
  avatarUrl: null,
};
const BRUNO: SessionUser = {
  id: '2',
  name: 'Bruno',
  email: 'bruno@gymflow.dev',
  role: 'admin',
  avatarUrl: null,
};

describe('session-store', () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, status: 'unknown', sessionVersion: 0 });
  });

  describe('endSessionIfCurrent', () => {
    it('encerra a sessão quando o 401 é da sessão atual', () => {
      useSessionStore.getState().signIn(ANA);
      const requestVersion = useSessionStore.getState().sessionVersion;

      endSessionIfCurrent(requestVersion);

      expect(useSessionStore.getState().status).toBe('signed-out');
      expect(useSessionStore.getState().user).toBeNull();
    });

    it('não desloga a sessão nova quando o 401 atrasado é de uma sessão anterior', () => {
      useSessionStore.getState().signIn(ANA);
      const oldRequestVersion = useSessionStore.getState().sessionVersion;
      useSessionStore.getState().signOut();
      useSessionStore.getState().signIn(BRUNO);

      endSessionIfCurrent(oldRequestVersion);

      expect(useSessionStore.getState().status).toBe('signed-in');
      expect(useSessionStore.getState().user).toEqual(BRUNO);
    });

    it('não faz nada quando já está sem sessão', () => {
      useSessionStore.getState().signOut();
      const before = useSessionStore.getState().sessionVersion;

      endSessionIfCurrent(before);

      expect(useSessionStore.getState().sessionVersion).toBe(before);
      expect(useSessionStore.getState().status).toBe('signed-out');
    });
  });

  describe('confirmSession', () => {
    it('confirma a sessão só enquanto o status é desconhecido', () => {
      useSessionStore.getState().confirmSession(ANA);

      expect(useSessionStore.getState().status).toBe('signed-in');
      expect(useSessionStore.getState().user).toEqual(ANA);
    });

    it('ignora a resposta de validação que chega depois de um logout', () => {
      useSessionStore.getState().signIn(ANA);
      useSessionStore.getState().signOut();

      useSessionStore.getState().confirmSession(ANA);

      expect(useSessionStore.getState().status).toBe('signed-out');
      expect(useSessionStore.getState().user).toBeNull();
    });

    it('não sobe a versão da sessão, para não invalidar 401 em voo', () => {
      const before = useSessionStore.getState().sessionVersion;

      useSessionStore.getState().confirmSession(ANA);

      expect(useSessionStore.getState().sessionVersion).toBe(before);
    });
  });

  describe('setUser', () => {
    it('troca o usuário só com sessão confirmada', () => {
      useSessionStore.getState().setUser(BRUNO);

      expect(useSessionStore.getState().user).toBeNull();

      useSessionStore.getState().signIn(ANA);
      useSessionStore.getState().setUser(BRUNO);

      expect(useSessionStore.getState().user).toEqual(BRUNO);
    });
  });

  describe('removeLegacyToken', () => {
    it('apaga a chave antiga que guardava o JWT', () => {
      const storage = { removeItem: vi.fn() };

      removeLegacyToken(storage);

      expect(storage.removeItem).toHaveBeenCalledWith('gymflow.session');
    });
  });
});
