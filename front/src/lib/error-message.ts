import { ApiError } from '@/lib/api-error';

// Erro da API vai ao usuário com a message dela (ex.: 409 "possui matrículas"); o resto cai no texto de fallback do contexto.
export function toErrorMessage(cause: unknown, fallback: string): string {
  if (cause instanceof ApiError) return cause.message;
  return fallback;
}
