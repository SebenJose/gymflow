import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { MaxByteLength } from '../../../common/validation/max-byte-length.js';

const NAME_MAX_LENGTH = 120;
const PASSWORD_MIN_LENGTH = 8;
// O bcrypt ignora o que passar de 72 bytes, e acentos e emoji ocupam mais de 1 byte cada.
const PASSWORD_MAX_BYTES = 72;

export class RegisterDto {
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @MaxLength(NAME_MAX_LENGTH, {
    message: `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres`,
  })
  name: string;

  @IsEmail({}, { message: 'Informe um e-mail válido' })
  email: string;

  @IsString({ message: 'A senha deve ser um texto' })
  @MinLength(PASSWORD_MIN_LENGTH, {
    message: `A senha deve ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres`,
  })
  @MaxByteLength(PASSWORD_MAX_BYTES, {
    message: `A senha deve ter no máximo ${PASSWORD_MAX_BYTES} bytes (acentos e emoji contam como mais de 1)`,
  })
  password: string;
}
