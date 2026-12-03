import { z } from 'zod';
import { emailSchema } from './login-schema';

// Limites espelhados da API (POST /auth/register).
const NAME_MAX_LENGTH = 120;
const PASSWORD_MIN_LENGTH = 8;
// O bcrypt considera só os primeiros 72 bytes (UTF-8), não 72 caracteres.
const PASSWORD_MAX_BYTES = 72;
const PASSWORD_TOO_LONG_MESSAGE =
  `A senha é longa demais: o limite é de ${PASSWORD_MAX_BYTES} bytes. ` +
  'Letras acentuadas e emojis ocupam mais de um byte cada.';

const utf8Encoder = new TextEncoder();

function isWithinByteLimit(value: string): boolean {
  return utf8Encoder.encode(value).length <= PASSWORD_MAX_BYTES;
}

// Regra de senha nova, usada no cadastro e na redefinição de senha.
export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `A senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`)
  .refine(isWithinByteLimit, PASSWORD_TOO_LONG_MESSAGE);

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe seu nome.')
    .max(NAME_MAX_LENGTH, `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`),
  email: emailSchema,
  password: newPasswordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
