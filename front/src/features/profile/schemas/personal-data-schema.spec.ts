import { describe, expect, it } from 'vitest';
import {
  personalDataSchema,
  toPersonalDataUpdate,
  toPersonalDataValues,
  type PersonalDataValues,
} from './personal-data-schema';
import type { Profile } from './profile-schema';

const PROFILE: Profile = {
  id: 'u1',
  name: 'Ana Lima',
  email: 'ana@gymflow.dev',
  role: 'student',
  phone: '11987651111',
  birthDate: '1995-03-14',
  cpf: null,
  createdAt: '2026-01-10T12:00:00.000Z',
  monthlyWorkoutGoal: null,
  avatarUrl: null,
};
// CPF fictício com dígitos verificadores válidos.
const VALID_CPF = '529.982.247-25';

function errorPaths(values: PersonalDataValues): string[] {
  const result = personalDataSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('personalDataSchema', () => {
  const base = toPersonalDataValues(PROFILE);

  it('aceita os dados do perfil, com telefone mascarado', () => {
    expect(base.phone).toBe('(11) 98765-1111');
    expect(errorPaths(base)).toEqual([]);
  });

  it('aceita telefone, nascimento e CPF vazios', () => {
    expect(errorPaths({ ...base, phone: '', birthDate: '', cpf: '' })).toEqual([]);
  });

  it('rejeita nome vazio, telefone sem DDD e CPF com dígito verificador errado', () => {
    expect(errorPaths({ ...base, name: '  ' })).toEqual(['name']);
    expect(errorPaths({ ...base, phone: '98765-4321' })).toEqual(['phone']);
    expect(errorPaths({ ...base, cpf: '529.982.247-26' })).toEqual(['cpf']);
    expect(errorPaths({ ...base, cpf: '111.111.111-11' })).toEqual(['cpf']);
  });
});

describe('toPersonalDataUpdate', () => {
  const base = toPersonalDataValues(PROFILE);

  it('sem mudança, não há requisição', () => {
    expect(toPersonalDataUpdate(base, PROFILE)).toBeUndefined();
  });

  it('envia só o que mudou, com telefone e CPF só em dígitos', () => {
    const update = toPersonalDataUpdate(
      { ...base, phone: '(21) 3333-4444', cpf: VALID_CPF },
      PROFILE,
    );
    expect(update).toEqual({ phone: '2133334444', cpf: '52998224725' });
  });

  it('campo apagado vira null para a API remover', () => {
    expect(toPersonalDataUpdate({ ...base, phone: '', birthDate: '' }, PROFILE)).toEqual({
      phone: null,
      birthDate: null,
    });
  });

  it('CPF já salvo nunca é reenviado', () => {
    const withCpf: Profile = { ...PROFILE, cpf: '52998224725' };
    const values = toPersonalDataValues(withCpf);
    expect(values.cpf).toBe(VALID_CPF);
    expect(toPersonalDataUpdate({ ...values, name: 'Ana L.' }, withCpf)).toEqual({
      name: 'Ana L.',
    });
  });
});
