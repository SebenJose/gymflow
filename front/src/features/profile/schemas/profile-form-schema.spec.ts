import { describe, expect, it } from 'vitest';
import { profileFormSchema, toProfileUpdate, type ProfileFormValues } from './profile-form-schema';

const BASE_VALUES: ProfileFormValues = {
  name: 'Mariana Lopes',
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

function issuePaths(values: ProfileFormValues): string[] {
  const result = profileFormSchema.safeParse(values);
  if (result.success) return [];
  return result.error.issues.map((issue) => issue.path.join('.'));
}

function issueMessage(values: ProfileFormValues, path: string): string | undefined {
  const result = profileFormSchema.safeParse(values);
  if (result.success) return undefined;
  return result.error.issues.find((issue) => issue.path.join('.') === path)?.message;
}

describe('profileFormSchema', () => {
  it('aceita só o nome preenchido, sem alterar a senha', () => {
    expect(profileFormSchema.safeParse(BASE_VALUES).success).toBe(true);
  });

  it('rejeita nome vazio e só de espaços', () => {
    expect(issuePaths({ ...BASE_VALUES, name: '   ' })).toContain('name');
  });

  it('rejeita nome com mais de 120 caracteres e aceita exatamente 120', () => {
    expect(issuePaths({ ...BASE_VALUES, name: 'a'.repeat(121) })).toContain('name');
    expect(issuePaths({ ...BASE_VALUES, name: 'a'.repeat(120) })).not.toContain('name');
  });

  it('rejeita nova senha com menos de 8 caracteres', () => {
    expect(
      issuePaths({
        ...BASE_VALUES,
        currentPassword: 'antiga123',
        newPassword: '1234567',
        confirmPassword: '1234567',
      }),
    ).toContain('newPassword');
  });

  it('aceita nova senha de 8 caracteres', () => {
    expect(
      issuePaths({
        ...BASE_VALUES,
        currentPassword: 'antiga123',
        newPassword: '12345678',
        confirmPassword: '12345678',
      }),
    ).toEqual([]);
  });

  it('aceita 72 bytes e rejeita 74 bytes com acentos (contagem em bytes, não em caracteres)', () => {
    const at72Bytes = 'á'.repeat(36);
    const at74Bytes = 'á'.repeat(37);
    expect(
      issuePaths({
        ...BASE_VALUES,
        currentPassword: 'antiga123',
        newPassword: at72Bytes,
        confirmPassword: at72Bytes,
      }),
    ).not.toContain('newPassword');
    expect(
      issuePaths({
        ...BASE_VALUES,
        currentPassword: 'antiga123',
        newPassword: at74Bytes,
        confirmPassword: at74Bytes,
      }),
    ).toContain('newPassword');
  });

  it('exige a senha atual quando há nova senha', () => {
    expect(
      issueMessage(
        { ...BASE_VALUES, newPassword: '12345678', confirmPassword: '12345678' },
        'currentPassword',
      ),
    ).toBe('Informe a senha atual para definir uma nova senha.');
  });

  it('rejeita confirmação diferente da nova senha', () => {
    expect(
      issuePaths({
        ...BASE_VALUES,
        currentPassword: 'antiga123',
        newPassword: '12345678',
        confirmPassword: '12345679',
      }),
    ).toContain('confirmPassword');
  });

  it('rejeita confirmação preenchida sem nova senha', () => {
    expect(issuePaths({ ...BASE_VALUES, confirmPassword: '12345678' })).toContain(
      'confirmPassword',
    );
  });
});

describe('toProfileUpdate', () => {
  const CURRENT_NAME = 'Mariana Lopes';

  it('devolve undefined quando nada mudou (sem requisição)', () => {
    expect(toProfileUpdate(BASE_VALUES, CURRENT_NAME)).toBeUndefined();
  });

  it('envia só o nome quando o nome muda e a senha não', () => {
    expect(toProfileUpdate({ ...BASE_VALUES, name: 'Mari' }, CURRENT_NAME)).toEqual({
      name: 'Mari',
    });
  });

  it('não envia o nome quando é igual ao atual', () => {
    const update = toProfileUpdate(
      {
        ...BASE_VALUES,
        currentPassword: 'antiga123',
        newPassword: '12345678',
        confirmPassword: '12345678',
      },
      CURRENT_NAME,
    );
    expect(update).toEqual({ currentPassword: 'antiga123', newPassword: '12345678' });
    expect(update).not.toHaveProperty('name');
  });

  it('não envia campos de senha quando não há nova senha', () => {
    expect(
      toProfileUpdate({ ...BASE_VALUES, currentPassword: 'antiga123' }, CURRENT_NAME),
    ).toBeUndefined();
  });
});
