import { describe, expect, it } from 'vitest';
import { createUserSchema } from './create-user-schema';

const VALID_INPUT = {
  name: 'Ana Souza',
  email: 'ana@example.com',
  password: 'senha-segura',
  role: 'instructor',
};

const utf8Encoder = new TextEncoder();

describe('createUserSchema', () => {
  it('aceita dados válidos com papel', () => {
    expect(createUserSchema.safeParse(VALID_INPUT).success).toBe(true);
  });

  it('rejeita papel fora da lista', () => {
    expect(createUserSchema.safeParse({ ...VALID_INPUT, role: 'gerente' }).success).toBe(false);
  });

  it('rejeita papel ausente', () => {
    const withoutRole = {
      name: VALID_INPUT.name,
      email: VALID_INPUT.email,
      password: VALID_INPUT.password,
    };
    expect(createUserSchema.safeParse(withoutRole).success).toBe(false);
  });

  it('rejeita senha de 73 bytes com acento, mesmo com menos de 72 caracteres', () => {
    // 35 "á" (2 bytes cada) + 3 letras = 73 bytes em 38 caracteres.
    const password = 'á'.repeat(35) + 'aaa';
    expect(utf8Encoder.encode(password).length).toBe(73);
    expect(createUserSchema.safeParse({ ...VALID_INPUT, password }).success).toBe(false);
  });

  it('aceita senha de exatos 72 bytes com acento', () => {
    const password = 'á'.repeat(36);
    expect(utf8Encoder.encode(password).length).toBe(72);
    expect(createUserSchema.safeParse({ ...VALID_INPUT, password }).success).toBe(true);
  });
});
