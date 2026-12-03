import { IsBoolean, IsOptional } from 'class-validator';
import type { UserRole } from '../../../common/types/user-role.js';
import { BirthDateField, CpfField, PhoneField } from './personal-data-fields.js';
import { IsUserRole } from './user-role-validation.js';

export class UpdateUserDto {
  @IsOptional()
  @IsUserRole()
  role?: UserRole;

  @IsOptional()
  @IsBoolean({ message: 'isActive deve ser verdadeiro ou falso' })
  isActive?: boolean;

  @PhoneField()
  phone?: string | null;

  @BirthDateField()
  birthDate?: string | null;

  @CpfField()
  cpf?: string;
}
