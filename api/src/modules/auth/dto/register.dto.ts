import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { USER_NAME_MAX_LENGTH } from '../../users/dto/user-constraints.js';
import { IsNewPassword } from './is-new-password.decorator.js';

export class RegisterDto {
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @MaxLength(USER_NAME_MAX_LENGTH, {
    message: `O nome deve ter no máximo ${USER_NAME_MAX_LENGTH} caracteres`,
  })
  name: string;

  @IsEmail({}, { message: 'Informe um e-mail válido' })
  email: string;

  @IsNewPassword()
  password: string;
}
