import { ApiError } from '@/lib/api-error';

const UNEXPECTED_SAVE_MESSAGE = 'Não foi possível salvar a ficha. Tente novamente.';
const CREATE_UNCERTAIN_MESSAGE =
  'Não foi possível confirmar se a ficha foi salva. Confira as fichas do aluno antes de salvar de novo.';

// Status 0 (rede, timeout) e 5xx: a ficha pode ter sido gravada mesmo com erro.
export function toSaveError(cause: unknown, isCreating: boolean): ApiError {
  const error = cause instanceof ApiError ? cause : new ApiError(0, UNEXPECTED_SAVE_MESSAGE);
  const isUncertain = error.statusCode === 0 || error.statusCode >= 500;
  if (isCreating && isUncertain) return new ApiError(error.statusCode, CREATE_UNCERTAIN_MESSAGE);
  return error;
}
