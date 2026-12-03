import { z } from 'zod';
import { newPasswordSchema } from '@/features/auth';

const CURRENT_PASSWORD_REQUIRED_MESSAGE = 'Informe a senha atual.';

// A nova senha segue a mesma regra do cadastro e da redefinição.
export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, CURRENT_PASSWORD_REQUIRED_MESSAGE),
  newPassword: newPasswordSchema,
});

export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>;

export const EMPTY_PASSWORD_CHANGE: PasswordChangeValues = {
  currentPassword: '',
  newPassword: '',
};
