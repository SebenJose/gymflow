import { IsEnum } from 'class-validator';
import { UserRole } from '../../../common/types/user-role.js';

/** Valida o papel com a mesma mensagem em todas as entradas que o recebem. */
export const IsUserRole = (): PropertyDecorator =>
  IsEnum(UserRole, { message: `O papel deve ser: ${Object.values(UserRole).join(', ')}` });
