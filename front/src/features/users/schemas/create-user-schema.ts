import { z } from 'zod';
import { registerSchema } from '@/features/auth';
import { USER_ROLES } from '@/lib/roles';

const ROLE_REQUIRED_MESSAGE = 'Escolha um papel para o usuário.';

// Mesmas regras do cadastro público (nome, e-mail e senha), mais o papel escolhido pelo admin.
export const createUserSchema = registerSchema.extend({
  role: z.enum(USER_ROLES, { error: ROLE_REQUIRED_MESSAGE }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
