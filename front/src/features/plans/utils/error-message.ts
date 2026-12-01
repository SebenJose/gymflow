import { ApiError } from '@/lib/api-error';

// Erro da API vai ao usuário com a message dela (ex.: 409 "possui matrículas"); o resto cai no texto padrão.
export function toErrorMessage(cause: unknown, fallback: string): string {
  return cause instanceof ApiError ? cause.message : fallback;
}
