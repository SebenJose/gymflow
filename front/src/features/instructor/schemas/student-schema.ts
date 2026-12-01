import { z } from 'zod';

// Espelha o DTO de usuário da API (api/src/modules/users/dto/user-response.dto.ts), só com os campos usados.

export const studentSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
});

export const studentListSchema = z.array(studentSchema);

// Id vindo da URL: fora do formato UUID a API responde 400, então a tela trata antes de consultar.
export const studentIdSchema = z.guid();

export type Student = z.infer<typeof studentSchema>;
