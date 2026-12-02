import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../../common/types/auth-user.type.js';
import { IS_OPTIONAL_AUTH_KEY } from '../../common/decorators/optional-auth.decorator.js';
import { UserRole } from '../../common/types/user-role.js';
import type { User } from '../users/entities/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import { ActiveUserGuard, REVOKED_SESSION_MESSAGE } from './active-user.guard.js';

describe('ActiveUserGuard', () => {
  const reflector = { getAllAndOverride: vi.fn<(key: string) => boolean | undefined>() };
  const usersService = { findActiveById: vi.fn<UsersService['findActiveById']>() };
  // Os mocks cobrem só os métodos usados pelo guard.
  const guard = new ActiveUserGuard(
    reflector as unknown as Reflector,
    usersService as unknown as UsersService,
  );

  function contextFor(request: Partial<AuthenticatedRequest>): ExecutionContext {
    // Contexto mínimo: o guard só lê a requisição e os metadados de rota.
    return {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
  }

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('libera sem consultar o banco quando não há usuário autenticado', async () => {
    await expect(guard.canActivate(contextFor({}))).resolves.toBe(true);
    expect(usersService.findActiveById).not.toHaveBeenCalled();
  });

  it('libera o usuário ativo e usa o papel atual do banco, não o do token', async () => {
    // Entidade parcial: o guard só lê id, papel e o corte de sessões.
    usersService.findActiveById.mockResolvedValue({
      id: 'u1',
      role: UserRole.Student,
      sessionsValidAfter: null,
    } as User);
    const request: Partial<AuthenticatedRequest> = { user: { id: 'u1', role: UserRole.Admin } };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);

    expect(usersService.findActiveById).toHaveBeenCalledWith('u1');
    expect(request.user).toEqual({ id: 'u1', role: UserRole.Student });
  });

  it('lança 401 quando o usuário do token foi desativado ou removido', async () => {
    usersService.findActiveById.mockResolvedValue(null);
    const request = { user: { id: 'u1', role: UserRole.Student } };

    await expect(guard.canActivate(contextFor(request))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('em rota pública trata o usuário desativado como anônimo', async () => {
    usersService.findActiveById.mockResolvedValue(null);
    reflector.getAllAndOverride.mockReturnValue(true);
    const request: Partial<AuthenticatedRequest> = { user: { id: 'u1', role: UserRole.Student } };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.user).toBeUndefined();
  });

  it('em rota de login opcional trata o usuário desativado como anônimo', async () => {
    usersService.findActiveById.mockResolvedValue(null);
    reflector.getAllAndOverride.mockImplementation((key) => key === IS_OPTIONAL_AUTH_KEY);
    const request: Partial<AuthenticatedRequest> = { user: { id: 'u1', role: UserRole.Student } };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.user).toBeUndefined();
  });

  describe('corte de sessões (senha redefinida)', () => {
    const cutoff = new Date('2026-12-02T12:00:05.000Z');
    const cutoffSeconds = cutoff.getTime() / 1000;
    // Entidade parcial: o guard só lê id, papel e o corte de sessões.
    const resetUser = { id: 'u1', role: UserRole.Student, sessionsValidAfter: cutoff } as User;

    it('lança 401 para o token emitido antes do corte', async () => {
      usersService.findActiveById.mockResolvedValue(resetUser);
      const request = { user: { id: 'u1', role: UserRole.Student, issuedAt: cutoffSeconds - 1 } };

      await expect(guard.canActivate(contextFor(request))).rejects.toThrow(
        new UnauthorizedException(REVOKED_SESSION_MESSAGE),
      );
    });

    it('libera o token emitido no mesmo segundo do corte ou depois', async () => {
      usersService.findActiveById.mockResolvedValue(resetUser);
      for (const issuedAt of [cutoffSeconds, cutoffSeconds + 60]) {
        const request = { user: { id: 'u1', role: UserRole.Student, issuedAt } };

        await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
        expect(request.user).toEqual({ id: 'u1', role: UserRole.Student });
      }
    });

    it('em rota pública trata o token revogado como anônimo', async () => {
      usersService.findActiveById.mockResolvedValue(resetUser);
      reflector.getAllAndOverride.mockReturnValue(true);
      const request: Partial<AuthenticatedRequest> = {
        user: { id: 'u1', role: UserRole.Student, issuedAt: cutoffSeconds - 1 },
      };

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(request.user).toBeUndefined();
    });
  });
});
