import type { UserRole } from '../../../common/types/user-role.js';
import { RegisterDto } from '../../auth/dto/register.dto.js';
import { IsUserRole } from './user-role-validation.js';

/** Cadastro feito pelo admin: mesmas regras do cadastro público (inclusive a senha), mais o papel. */
export class CreateUserDto extends RegisterDto {
  @IsUserRole()
  role: UserRole;
}
