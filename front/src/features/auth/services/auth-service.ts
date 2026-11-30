import { z } from 'zod';
import { api } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import { USER_ROLES } from '@/lib/roles';
import type { LoginInput } from '../schemas/login-schema';
import type { RegisterInput } from '../schemas/register-schema';

const LOGIN_PATH = '/auth/login';
const REGISTER_PATH = '/auth/register';

const UNEXPECTED_ERROR_MESSAGE = 'Não foi possível concluir. Tente novamente.';
const INVALID_CREDENTIALS_MESSAGE = 'E-mail ou senha incorretos. Confira e tente de novo.';
const EMAIL_IN_USE_MESSAGE = 'Este e-mail já está cadastrado.';
const INVALID_DATA_MESSAGE = 'Revise os dados informados.';

const authUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
});

const authResponseSchema = z.object({
  accessToken: z.string(),
  user: authUserSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

export type AuthFormError = {
  message: string;
  details: string[];
};

export function login(input: LoginInput): Promise<AuthResponse> {
  return api.post(LOGIN_PATH, authResponseSchema, input);
}

export function register(input: RegisterInput): Promise<AuthResponse> {
  return api.post(REGISTER_PATH, authResponseSchema, input);
}

// Traduz o erro da API para a mensagem exibida no formulário. Erros de rede (status 0) e
// os demais seguem a mensagem do ApiError, que já vem em português.
export function toAuthFormError(cause: unknown): AuthFormError {
  if (!(cause instanceof ApiError)) return { message: UNEXPECTED_ERROR_MESSAGE, details: [] };

  switch (cause.statusCode) {
    case 401:
      return { message: INVALID_CREDENTIALS_MESSAGE, details: [] };
    case 409:
      return { message: EMAIL_IN_USE_MESSAGE, details: [] };
    case 400:
      return { message: INVALID_DATA_MESSAGE, details: cause.details };
    default:
      return { message: cause.message, details: [] };
  }
}
