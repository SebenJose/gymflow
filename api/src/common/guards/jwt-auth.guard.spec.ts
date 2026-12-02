import { type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { JwtService } from '@nestjs/jwt';
import { IS_OPTIONAL_AUTH_KEY } from '../decorators/optional-auth.decorator.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { SESSION_COOKIE_NAME } from '../http/session-cookie.js';
import type { AuthenticatedRequest } from '../types/auth-user.type.js';
import { UserRole } from '../types/user-role.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

describe('JwtAuthGuard', () => {
  const reflector = { getAllAndOverride: vi.fn<(key: string) => boolean | undefined>() };
  const jwtService = { verifyAsync: vi.fn<(token: string) => Promise<object>>() };
  // Os mocks cobrem só os métodos usados pelo guard.
  const guard = new JwtAuthGuard(
    reflector as unknown as Reflector,
    jwtService as unknown as JwtService,
  );

  function contextFor(request: Partial<AuthenticatedRequest>): ExecutionContext {
    return {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
  }

  function requestWith(authorization?: string): Partial<AuthenticatedRequest> {
    return { headers: authorization === undefined ? {} : { authorization } };
  }

  function requestWithCookie(token: string, authorization?: string): Partial<AuthenticatedRequest> {
    const cookie = `outro=1; ${SESSION_COOKIE_NAME}=${token}`;
    return { headers: authorization === undefined ? { cookie } : { cookie, authorization } };
  }

  /** Simula os metadados que `@Public()` e `@OptionalAuth()` gravam na rota. */
  function markRoute(...keys: string[]): void {
    reflector.getAllAndOverride.mockImplementation((key) =>
      keys.includes(key) ? true : undefined,
    );
  }

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('libera rotas marcadas com @Public() sem exigir token', async () => {
    markRoute(IS_PUBLIC_KEY);

    await expect(guard.canActivate(contextFor(requestWith()))).resolves.toBe(true);
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('lança 401 sem cabeçalho Authorization', async () => {
    await expect(guard.canActivate(contextFor(requestWith()))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('lança 401 quando o esquema não é Bearer', async () => {
    await expect(guard.canActivate(contextFor(requestWith('Basic abc')))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('lança 401 quando o token não é válido', async () => {
    jwtService.verifyAsync.mockRejectedValue(new Error('jwt expired'));

    await expect(
      guard.canActivate(contextFor(requestWith('Bearer expirado'))),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('lança 401 quando o payload não tem o formato esperado', async () => {
    jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', role: 'superuser' });

    await expect(guard.canActivate(contextFor(requestWith('Bearer token')))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('anexa o usuário do token à requisição', async () => {
    jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', role: UserRole.Admin, iat: 1 });
    const request = requestWith('Bearer valido');

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(jwtService.verifyAsync).toHaveBeenCalledWith('valido');
    expect(request.user).toEqual({ id: 'u1', role: UserRole.Admin, issuedAt: 1 });
  });

  describe('cookie de sessão', () => {
    it('anexa o usuário do token lido do cookie', async () => {
      jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', role: UserRole.Student });
      const request = requestWithCookie('do-cookie');

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(jwtService.verifyAsync).toHaveBeenCalledWith('do-cookie');
      expect(request.user).toEqual({ id: 'u1', role: UserRole.Student });
    });

    it('lança 401 quando o token do cookie não é válido', async () => {
      jwtService.verifyAsync.mockRejectedValue(new Error('jwt expired'));

      await expect(
        guard.canActivate(contextFor(requestWithCookie('expirado'))),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('prefere o cookie ao cabeçalho Bearer quando os dois vêm', async () => {
      jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', role: UserRole.Student });
      const request = requestWithCookie('do-cookie', 'Bearer do-cabecalho');

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(jwtService.verifyAsync).toHaveBeenCalledTimes(1);
      expect(jwtService.verifyAsync).toHaveBeenCalledWith('do-cookie');
    });

    it('não recorre ao Bearer quando o cookie é inválido', async () => {
      jwtService.verifyAsync.mockImplementation((token) =>
        token === 'do-cabecalho'
          ? Promise.resolve({ sub: 'u1', role: UserRole.Admin })
          : Promise.reject(new Error('invalid signature')),
      );

      await expect(
        guard.canActivate(contextFor(requestWithCookie('adulterado', 'Bearer do-cabecalho'))),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('em rota @Public() não lê o cookie', async () => {
      markRoute(IS_PUBLIC_KEY);

      await expect(guard.canActivate(contextFor(requestWithCookie('qualquer')))).resolves.toBe(
        true,
      );
      expect(jwtService.verifyAsync).not.toHaveBeenCalled();
    });

    it('em rota @OptionalAuth() trata cookie inválido como anônimo', async () => {
      markRoute(IS_OPTIONAL_AUTH_KEY);
      jwtService.verifyAsync.mockRejectedValue(new Error('jwt expired'));
      const request = requestWithCookie('expirado');

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(request.user).toBeUndefined();
    });

    it('em rota @OptionalAuth() anexa o usuário do cookie válido', async () => {
      markRoute(IS_OPTIONAL_AUTH_KEY);
      jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', role: UserRole.Student });
      const request = requestWithCookie('valido');

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(request.user).toEqual({ id: 'u1', role: UserRole.Student });
    });
  });

  describe('rotas com @OptionalAuth()', () => {
    beforeEach(() => {
      markRoute(IS_OPTIONAL_AUTH_KEY);
    });

    it('libera sem token, como anônimo', async () => {
      const request = requestWith();

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(request.user).toBeUndefined();
      expect(jwtService.verifyAsync).not.toHaveBeenCalled();
    });

    it('anexa o usuário quando o token é válido', async () => {
      jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', role: UserRole.Student });
      const request = requestWith('Bearer valido');

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(request.user).toEqual({ id: 'u1', role: UserRole.Student });
    });

    it('trata token inválido ou expirado como anônimo, sem 401', async () => {
      jwtService.verifyAsync.mockRejectedValue(new Error('jwt expired'));
      const request = requestWith('Bearer expirado');

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(request.user).toBeUndefined();
    });

    it('trata payload em formato inesperado como anônimo', async () => {
      jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', role: 'superuser' });
      const request = requestWith('Bearer estranho');

      await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
      expect(request.user).toBeUndefined();
    });
  });
});
