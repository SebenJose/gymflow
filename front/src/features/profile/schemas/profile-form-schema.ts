import { z } from 'zod';
import { registerSchema } from '@/features/auth';
import type { Profile, ProfileUpdate } from './profile-schema';

const NAME_MAX_LENGTH = 120;

const NAME_REQUIRED_MESSAGE = 'Informe seu nome.';
const NAME_TOO_LONG_MESSAGE = `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`;
const CURRENT_PASSWORD_REQUIRED_MESSAGE = 'Informe a senha atual para definir uma nova senha.';
const PASSWORD_MISMATCH_MESSAGE = 'As senhas não conferem.';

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
    // Senha vazia = não alterar; preenchida, segue a mesma regra do cadastro.
    if (values.newPassword !== '') {
      const passwordResult = registerSchema.shape.password.safeParse(values.newPassword);
      if (!passwordResult.success) {
        for (const issue of passwordResult.error.issues) {
          context.addIssue({ code: 'custom', path: ['newPassword'], message: issue.message });
        }
      }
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
