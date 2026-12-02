import { Transform, type TransformFnParams } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { MaxByteLength } from '../../../common/validation/max-byte-length.js';

// Mesmos limites do RegisterDto: o perfil editado precisa continuar válido para o cadastro.
const NAME_MAX_LENGTH = 120;
const PASSWORD_MIN_LENGTH = 8;
// O bcrypt ignora o que passar de 72 bytes, e acentos e emoji ocupam mais de 1 byte cada.
const PASSWORD_MAX_BYTES = 72;

/** Ausente = não alterar. `null` não conta como ausente: é rejeitado pelos validadores. */
function isPresent(_dto: object, value: unknown): boolean {
  return value !== undefined;
}

/** Apara o nome antes de validar, para que um nome só de espaços conte como vazio. */
function trimString({ value }: TransformFnParams): unknown {
  const raw: unknown = value;
  return typeof raw === 'string' ? raw.trim() : raw;
}

/** Edição do próprio perfil. Papel, situação e e-mail ficam de fora (o whitelist os rejeita). */
export class UpdateMeDto {
  @ValidateIf(isPresent)
  @Transform(trimString)
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @MaxLength(NAME_MAX_LENGTH, {
    message: `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres`,
  })
  name?: string;

  @ValidateIf(isPresent)
  @IsString({ message: 'A senha atual deve ser um texto' })
  @IsNotEmpty({ message: 'Informe a senha atual' })
  currentPassword?: string;

  @ValidateIf(isPresent)
  @IsString({ message: 'A nova senha deve ser um texto' })
  @MinLength(PASSWORD_MIN_LENGTH, {
    message: `A nova senha deve ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres`,
  })
  @MaxByteLength(PASSWORD_MAX_BYTES, {
    message: `A nova senha deve ter no máximo ${PASSWORD_MAX_BYTES} bytes (acentos e emoji contam como mais de 1)`,
  })
  newPassword?: string;
}
