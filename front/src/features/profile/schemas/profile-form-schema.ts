import { z } from 'zod';
import type { Profile, ProfileUpdate } from './profile-schema';

// Limites espelhados da API (PATCH /users/me, update-me.dto.ts) e do cadastro (register-schema.ts).
// Replicados aqui porque `@/features/auth` ainda não exporta o schema de cadastro.
const NAME_MAX_LENGTH = 120;
const PASSWORD_MIN_LENGTH = 8;
// O bcrypt considera só os primeiros 72 bytes (UTF-8), não 72 caracteres.
const PASSWORD_MAX_BYTES = 72;

const NAME_REQUIRED_MESSAGE = 'Informe seu nome.';
const NAME_TOO_LONG_MESSAGE = `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`;
const PASSWORD_TOO_SHORT_MESSAGE = `A nova senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`;
const PASSWORD_TOO_LONG_MESSAGE =
  `A nova senha é longa demais: o limite é de ${PASSWORD_MAX_BYTES} bytes. ` +
  'Letras acentuadas e emojis ocupam mais de um byte cada.';
const CURRENT_PASSWORD_REQUIRED_MESSAGE = 'Informe a senha atual para definir uma nova senha.';
const PASSWORD_MISMATCH_MESSAGE = 'As senhas não conferem.';

const utf8Encoder = new TextEncoder();

function isWithinByteLimit(value: string): boolean {
  return utf8Encoder.encode(value).length <= PASSWORD_MAX_BYTES;
}

// Senha vazia = não alterar a senha. Só a nova senha é validada quando preenchida.
function isNewPasswordValid(value: string): boolean {
  return value === '' || value.length >= PASSWORD_MIN_LENGTH;
}

// Cross-field: nova senha exige a atual, e a confirmação precisa bater (inclusive quando só uma é digitada).
export const profileFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, NAME_REQUIRED_MESSAGE)
      .max(NAME_MAX_LENGTH, NAME_TOO_LONG_MESSAGE),
    currentPassword: z.string(),
    newPassword: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((values, context) => {
    if (!isNewPasswordValid(values.newPassword)) {
      context.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: PASSWORD_TOO_SHORT_MESSAGE,
      });
    }
    if (values.newPassword !== '' && !isWithinByteLimit(values.newPassword)) {
      context.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: PASSWORD_TOO_LONG_MESSAGE,
      });
    }
    if (values.newPassword !== '' && values.currentPassword === '') {
      context.addIssue({
        code: 'custom',
        path: ['currentPassword'],
        message: CURRENT_PASSWORD_REQUIRED_MESSAGE,
      });
    }
    if (values.confirmPassword !== values.newPassword) {
      context.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: PASSWORD_MISMATCH_MESSAGE,
      });
    }
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

export const PROFILE_FORM_EMPTY_PASSWORDS = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
} as const;

// Monta o corpo do PATCH só com o que mudou. Nada mudou: undefined (o diálogo fecha sem requisição).
export function toProfileUpdate(
  values: ProfileFormValues,
  currentName: string,
): ProfileUpdate | undefined {
  const isNameChanged = values.name !== currentName;
  const isPasswordChanged = values.newPassword !== '';
  if (!isNameChanged && !isPasswordChanged) return undefined;

  const update: ProfileUpdate = {};
  if (isNameChanged) update.name = values.name;
  if (isPasswordChanged) {
    update.currentPassword = values.currentPassword;
    update.newPassword = values.newPassword;
  }
  return update;
}

export function toProfileFormValues(profile: Profile): ProfileFormValues {
  return { name: profile.name, ...PROFILE_FORM_EMPTY_PASSWORDS };
}
