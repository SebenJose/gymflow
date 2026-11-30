import { z } from 'zod';

const EMAIL_INVALID_MESSAGE = 'Informe um e-mail válido.';
const PASSWORD_REQUIRED_MESSAGE = 'Informe sua senha.';

// trim antes do e-mail: espaços nas bordas não devem reprovar um endereço válido.
export const emailSchema = z.string().trim().pipe(z.email(EMAIL_INVALID_MESSAGE));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, PASSWORD_REQUIRED_MESSAGE),
});

export type LoginInput = z.infer<typeof loginSchema>;
