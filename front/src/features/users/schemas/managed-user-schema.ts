import { z } from 'zod';
import { USER_ROLES } from '@/lib/roles';

// Espelha UserResponseDto da API (GET /users e POST /users). A senha nunca volta na resposta.
export const managedUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
  isActive: z.boolean(),
  createdAt: z.string(),
});

export type ManagedUser = z.infer<typeof managedUserSchema>;
