import { describe, expect, it } from 'vitest';
import { UNIT_FORM_DEFAULT_VALUES, unitFormSchema } from './unit-form-schema';

describe('unitFormSchema', () => {
  it('exige o nome', () => {
    expect(unitFormSchema.safeParse({ ...UNIT_FORM_DEFAULT_VALUES, name: '  ' }).success).toBe(
      false,
    );
  });

  it('não aceita a unidade padrão desativada', () => {
    const result = unitFormSchema.safeParse({
      name: 'Principal',
      address: '',
      isActive: false,
      isDefault: true,
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['isActive']);
  });

  it('aceita unidade desativada que não é a padrão', () => {
    const values = { name: 'Norte', address: '', isActive: false, isDefault: false };
    expect(unitFormSchema.safeParse(values).success).toBe(true);
  });
});
