import { z } from 'zod';

// Recorte de `User` da API: só o que o select de instrutor precisa.
export const instructorSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export type Instructor = z.infer<typeof instructorSchema>;
