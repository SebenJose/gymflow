import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api-error';
import { toResetPasswordFormError } from './auth-service';

describe('toResetPasswordFormError', () => {
  it('trata 400 como link inválido, sem os detalhes técnicos', () => {
    const error = new ApiError(400, 'Dados inválidos', ['token must match']);
    expect(toResetPasswordFormError(error)).toEqual({
      message: 'Link inválido ou expirado. Solicite um novo.',
      details: [],
    });
  });

  it('mantém a mensagem padrão para outros erros', () => {
    expect(toResetPasswordFormError(new Error('boom'))).toEqual({
      message: 'Não foi possível concluir. Tente novamente.',
      details: [],
    });
  });
});
