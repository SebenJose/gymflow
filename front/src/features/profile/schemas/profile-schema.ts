import { z } from 'zod';
import { USER_ROLES } from '@/lib/roles';

// Espelha PrivateUserResponseDto (api/src/modules/users/dto): o próprio usuário vê CPF e telefone.
// A senha nunca sai da API.
export const profileSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
  phone: z.string().nullable(),
  birthDate: z.string().nullable(),
  cpf: z.string().nullable(),
  createdAt: z.iso.datetime(),
  // Treinos por mês definidos pela equipe (P1); null = sem meta.
  monthlyWorkoutGoal: z.number().int().nullable(),
  // Caminho da foto na API (com a versão); null = sem foto.
  avatarUrl: z.string().nullable(),
});

export type Profile = z.infer<typeof profileSchema>;

// Corpo de PATCH /users/me: só os campos que mudaram. A API rejeita campos fora desta lista.
// `null` apaga telefone e nascimento; o CPF não pode ser apagado.
export type ProfileUpdate = {
  name?: string;
  phone?: string | null;
  birthDate?: string | null;
  cpf?: string;
  currentPassword?: string;
  newPassword?: string;
};
