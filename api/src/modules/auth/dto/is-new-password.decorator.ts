import { applyDecorators } from '@nestjs/common';
import { IsString, MinLength } from 'class-validator';
import { MaxByteLength } from '../../../common/validation/max-byte-length.js';
import {
  USER_PASSWORD_MAX_BYTES,
  USER_PASSWORD_MIN_LENGTH,
} from '../../users/dto/user-constraints.js';

/** Regras da senha escolhida pelo usuário no cadastro e na redefinição. */
export function IsNewPassword(): PropertyDecorator {
  return applyDecorators(
    IsString({ message: 'A senha deve ser um texto' }),
    MinLength(USER_PASSWORD_MIN_LENGTH, {
      message: `A senha deve ter no mínimo ${USER_PASSWORD_MIN_LENGTH} caracteres`,
    }),
    MaxByteLength(USER_PASSWORD_MAX_BYTES, {
      message: `A senha deve ter no máximo ${USER_PASSWORD_MAX_BYTES} bytes (acentos e emoji contam como mais de 1)`,
    }),
  );
}
