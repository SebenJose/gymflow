import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_OPTIONAL_AUTH_KEY } from '../decorators/optional-auth.decorator.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { readCookie } from '../http/cookies.js';
import { SESSION_COOKIE_NAME } from '../http/session-cookie.js';
import type { AuthenticatedRequest, AuthUser, JwtPayload } from '../types/auth-user.type.js';
import { isUserRole } from '../types/user-role.js';

const BEARER_PREFIX = 'Bearer ';
const MISSING_TOKEN_MESSAGE = 'Token de acesso ausente';
const INVALID_TOKEN_MESSAGE = 'Token de acesso inválido ou expirado';

/**
 * O token vem do cookie de sessão `httpOnly` (front) ou, na falta dele, do cabeçalho
 * `Authorization: Bearer` (clientes de API e ferramentas). Com os dois, vale o cookie.
 *
 * Exige um token JWT válido em toda rota que não for marcada com `@Public()`.
 * Em rotas `@OptionalAuth()`, anexa o usuário se o token for válido e, caso contrário,
 * deixa o acesso seguir como anônimo.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (this.hasMetadata(context, IS_OPTIONAL_AUTH_KEY)) {
      const user = await this.tryAuthenticate(request);
      if (user !== undefined) {
        request.user = user;
      }
      return true;
    }
    if (this.hasMetadata(context, IS_PUBLIC_KEY)) {
      return true;
    }

    const token = accessTokenOf(request);
    if (token === undefined) {
      throw new UnauthorizedException(MISSING_TOKEN_MESSAGE);
    }
    const user = await this.verify(token);
    if (user === undefined) {
      throw new UnauthorizedException(INVALID_TOKEN_MESSAGE);
    }
    request.user = user;
    return true;
  }

  private hasMetadata(context: ExecutionContext, key: string): boolean {
    const value = this.reflector.getAllAndOverride<boolean | undefined>(key, [
      context.getHandler(),
      context.getClass(),
    ]);
    return value === true;
  }

  /** Um token ruim numa rota de auth opcional não é erro: o visitante só perde a identidade. */
  private async tryAuthenticate(request: AuthenticatedRequest): Promise<AuthUser | undefined> {
    const token = accessTokenOf(request);
    return token === undefined ? undefined : this.verify(token);
  }

  private async verify(token: string): Promise<AuthUser | undefined> {
    let payload: unknown;
    try {
      payload = await this.jwtService.verifyAsync<object>(token);
    } catch {
      return undefined;
    }
    if (!isJwtPayload(payload)) {
      return undefined;
    }
    const issuedAt = issuedAtOf(payload);
    return {
      id: payload.sub,
      role: payload.role,
      ...(issuedAt === undefined ? {} : { issuedAt }),
    };
  }
}

function accessTokenOf(request: AuthenticatedRequest): string | undefined {
  return readCookie(request.headers.cookie, SESSION_COOKIE_NAME) ?? bearerToken(request);
}

function bearerToken(request: AuthenticatedRequest): string | undefined {
  const header = request.headers.authorization;
  if (header === undefined || !header.startsWith(BEARER_PREFIX)) {
    return undefined;
  }
  return header.slice(BEARER_PREFIX.length);
}

function isJwtPayload(value: unknown): value is JwtPayload {
  return (
    typeof value === 'object' &&
    value !== null &&
    'sub' in value &&
    typeof value.sub === 'string' &&
    'role' in value &&
    isUserRole(value.role)
  );
}

/** `iat` (segundos) que o `jsonwebtoken` grava ao assinar; ausente se o token não o tiver. */
function issuedAtOf(payload: object): number | undefined {
  return 'iat' in payload && typeof payload.iat === 'number' ? payload.iat : undefined;
}
