import { describe, expect, it } from 'vitest';
import { forgotPasswordSchema, resetPasswordSchema } from './password-reset-schema';

const VALID_PASSWORD = 'novaSenha123';

describe('forgotPasswordSchema', () => {
  it('aceita e-mail com espaços nas bordas e devolve sem eles', () => {
    expect(forgotPasswordSchema.parse({ email: '  ana@gymflow.dev ' })).toEqual({
      email: 'ana@gymflow.dev',
    });
  });

  it('recusa e-mail inválido', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'ana@' }).success).toBe(false);
  });
});

describe('resetPasswordSchema', () => {
  it('aceita senhas iguais com 8+ caracteres', () => {
    const result = resetPasswordSchema.safeParse({
      password: VALID_PASSWORD,
      confirmPassword: VALID_PASSWORD,
    });
    expect(result.success).toBe(true);
  });

  it('aponta a confirmação quando as senhas não conferem', () => {
    const result = resetPasswordSchema.safeParse({
      password: VALID_PASSWORD,
      confirmPassword: 'outraSenha123',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['confirmPassword']);
    expect(result.error?.issues[0]?.message).toBe('As senhas não conferem.');
  });

  it('recusa senha curta, com a mesma regra do cadastro', () => {
    const result = resetPasswordSchema.safeParse({ password: 'curta1', confirmPassword: 'curta1' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['password']);
  });
});
