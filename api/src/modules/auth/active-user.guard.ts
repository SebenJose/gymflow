import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_OPTIONAL_AUTH_KEY } from '../../common/decorators/optional-auth.decorator.js';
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
    // Em rota pública ou de login opcional o token é dispensável: conta inativa segue como anônima.
    if (this.allowsAnonymous(context)) {
      delete request.user;
      return true;
    }
    throw new UnauthorizedException(INACTIVE_TOKEN_MESSAGE);
  }

  private allowsAnonymous(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    return [IS_PUBLIC_KEY, IS_OPTIONAL_AUTH_KEY].some(
      (key) => this.reflector.getAllAndOverride<boolean | undefined>(key, targets) === true,
    );
  }
}
