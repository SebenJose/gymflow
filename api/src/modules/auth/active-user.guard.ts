import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator.js';
import type { AuthenticatedRequest } from '../../common/types/auth-user.type.js';
import { UsersService } from '../users/users.service.js';

const INACTIVE_TOKEN_MESSAGE = 'Conta desativada ou inexistente. Entre novamente';

/**
 * Roda depois do JwtAuthGuard: o token só prova quem o usuário era ao logar. Aqui o usuário é
 * buscado no banco (uma consulta por chave primária por requisição autenticada), então um
 * token de conta desativada ou removida deixa de valer na hora, e o papel usado pelo
 * RolesGuard é o atual, não o gravado no token.
 */
@Injectable()
export class ActiveUserGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (request.user === undefined) {
      return true;
    }

    const user = await this.usersService.findActiveById(request.user.id);
    if (user !== null) {
      request.user = { id: user.id, role: user.role };
      return true;
    }
    // Em rota pública o token é opcional: conta inativa segue como visitante anônimo.
    if (this.isPublic(context)) {
      delete request.user;
      return true;
    }
    throw new UnauthorizedException(INACTIVE_TOKEN_MESSAGE);
  }

  private isPublic(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    return isPublic === true;
  }
}
