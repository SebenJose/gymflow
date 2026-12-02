import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { toBoolean } from '../../../common/transformers/to-boolean.transformer.js';
import type { UserRole } from '../../../common/types/user-role.js';
import { IsUserRole } from './user-role-validation.js';

export class QueryUsersDto {
  @IsOptional()
  @IsUserRole()
  role?: UserRole;

  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'isActive deve ser true ou false' })
  isActive?: boolean;
}
