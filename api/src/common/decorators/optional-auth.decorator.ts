import { type CustomDecorator, SetMetadata } from '@nestjs/common';

export const IS_OPTIONAL_AUTH_KEY = 'isOptionalAuth';

/**
 * Rota pública (dispensa `@Public()`) que reconhece quem está logado: com token válido o
 * usuário é anexado à requisição; sem token, ou com token inválido/expirado, o acesso segue
 * como anônimo.
 */
export const OptionalAuth = (): CustomDecorator => SetMetadata(IS_OPTIONAL_AUTH_KEY, true);
