import { describe, expect, it } from 'vitest';
import type { Unit } from '../schemas/unit-schema';
import { toCreateUnitPayload, toUpdateUnitPayload, unitToFormValues } from './unit-form-values';

const UNIT: Unit = {
  id: 'unit-1',
  name: 'Centro',
  address: 'Av. Brasil, 20',
  isActive: true,
  isDefault: false,
};

describe('unit-form-values', () => {
  it('leva o endereço ausente para o campo vazio', () => {
    expect(unitToFormValues({ ...UNIT, address: null }).address).toBe('');
  });

  it('não envia endereço vazio na criação', () => {
    expect(
      toCreateUnitPayload({ name: 'Norte', address: '', isActive: true, isDefault: false }),
    ).toEqual({ name: 'Norte', address: undefined });
  });

  it('remove o endereço com null ao editar', () => {
    const values = { ...unitToFormValues(UNIT), address: '' };
    expect(toUpdateUnitPayload(values, UNIT).address).toBeNull();
  });

  it('envia isDefault só quando a unidade passa a ser a padrão', () => {
    const values = { ...unitToFormValues(UNIT), isDefault: true };
    expect(toUpdateUnitPayload(values, UNIT).isDefault).toBe(true);
  });

  it('não reenvia isDefault para a unidade que já é a padrão', () => {
    const defaultUnit = { ...UNIT, isDefault: true };
    const payload = toUpdateUnitPayload(unitToFormValues(defaultUnit), defaultUnit);
    expect(payload.isDefault).toBeUndefined();
  });
});
