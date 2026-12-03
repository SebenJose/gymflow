import { z } from 'zod';
import { USER_ROLES } from '@/lib/roles';

// Espelha UserResponseDto (api/src/modules/users/dto). A senha nunca sai da API.
export const profileSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
  createdAt: z.iso.datetime(),
  // Treinos por mês definidos pela equipe (P1); null = sem meta.
  monthlyWorkoutGoal: z.number().int().nullable(),
});

export type Profile = z.infer<typeof profileSchema>;

// Corpo de PATCH /users/me: só os campos que mudaram. A API rejeita campos fora desta lista.
export type ProfileUpdate = {
  name?: string;
  currentPassword?: string;
  newPassword?: string;
};
