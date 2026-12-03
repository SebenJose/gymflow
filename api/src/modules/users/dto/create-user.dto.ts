import type { UserRole } from '../../../common/types/user-role.js';
import { RegisterDto } from '../../auth/dto/register.dto.js';
import { BirthDateField, CpfField, PhoneField } from './personal-data-fields.js';
import { IsUserRole } from './user-role-validation.js';

/**
 * Cadastro feito pelo admin: mesmas regras do cadastro público (inclusive a senha), mais o papel
 * e os dados pessoais opcionais.
 */
export class CreateUserDto extends RegisterDto {
  @IsUserRole()
  role: UserRole;

  @PhoneField()
  phone?: string | null;

  @BirthDateField()
  birthDate?: string | null;

  @CpfField()
  cpf?: string;
}
