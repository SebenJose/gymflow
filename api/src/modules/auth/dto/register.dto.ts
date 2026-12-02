import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { MaxByteLength } from '../../../common/validation/max-byte-length.js';
import {
  USER_NAME_MAX_LENGTH,
  USER_PASSWORD_MAX_BYTES,
  USER_PASSWORD_MIN_LENGTH,
} from '../../users/dto/user-constraints.js';

export class RegisterDto {
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @MaxLength(USER_NAME_MAX_LENGTH, {
    message: `O nome deve ter no máximo ${USER_NAME_MAX_LENGTH} caracteres`,
  })
  name: string;

  @IsEmail({}, { message: 'Informe um e-mail válido' })
  email: string;

  @IsString({ message: 'A senha deve ser um texto' })
  @MinLength(USER_PASSWORD_MIN_LENGTH, {
    message: `A senha deve ter no mínimo ${USER_PASSWORD_MIN_LENGTH} caracteres`,
  })
  @MaxByteLength(USER_PASSWORD_MAX_BYTES, {
    message: `A senha deve ter no máximo ${USER_PASSWORD_MAX_BYTES} bytes (acentos e emoji contam como mais de 1)`,
  })
  password: string;
}
