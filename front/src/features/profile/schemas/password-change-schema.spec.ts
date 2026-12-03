import { describe, expect, it } from 'vitest';
import { passwordChangeSchema } from './password-change-schema';

describe('passwordChangeSchema', () => {
  it('exige a senha atual', () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword: '',
      newPassword: 'nova-senha-1',
    });
    expect(result.success).toBe(false);
  });

  it('aplica à nova senha a regra do cadastro (mínimo de 8 caracteres)', () => {
    expect(
      passwordChangeSchema.safeParse({ currentPassword: 'atual123', newPassword: '1234567' })
        .success,
    ).toBe(false);
    expect(
      passwordChangeSchema.safeParse({ currentPassword: 'atual123', newPassword: '12345678' })
        .success,
    ).toBe(true);
  });
});
