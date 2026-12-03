import { Transform, type TransformFnParams } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { MaxByteLength } from '../../../common/validation/max-byte-length.js';
import { BirthDateField, CpfField, PhoneField } from './personal-data-fields.js';
import {
  USER_NAME_MAX_LENGTH,
  USER_PASSWORD_MAX_BYTES,
  USER_PASSWORD_MIN_LENGTH,
} from './user-constraints.js';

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
  @MaxLength(USER_NAME_MAX_LENGTH, {
    message: `O nome deve ter no máximo ${USER_NAME_MAX_LENGTH} caracteres`,
  })
  name?: string;

  @ValidateIf(isPresent)
  @IsString({ message: 'A senha atual deve ser um texto' })
  @IsNotEmpty({ message: 'Informe a senha atual' })
  currentPassword?: string;

  @ValidateIf(isPresent)
  @IsString({ message: 'A nova senha deve ser um texto' })
  @MinLength(USER_PASSWORD_MIN_LENGTH, {
    message: `A nova senha deve ter no mínimo ${USER_PASSWORD_MIN_LENGTH} caracteres`,
  })
  @MaxByteLength(USER_PASSWORD_MAX_BYTES, {
    message: `A nova senha deve ter no máximo ${USER_PASSWORD_MAX_BYTES} bytes (acentos e emoji contam como mais de 1)`,
  })
  newPassword?: string;

  @PhoneField()
  phone?: string | null;

  @BirthDateField()
  birthDate?: string | null;

  @CpfField()
  cpf?: string;
}
