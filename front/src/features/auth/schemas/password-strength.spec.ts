import { describe, expect, it } from 'vitest';
import { getPasswordStrength } from './password-strength';

describe('getPasswordStrength', () => {
  it('é vazia sem senha', () => {
    expect(getPasswordStrength('')).toBe('empty');
  });

  it('é fraca abaixo de 8 caracteres, mesmo variada', () => {
    expect(getPasswordStrength('Ab1!x')).toBe('weak');
  });

  it('é fraca com 8+ só de letras minúsculas', () => {
    expect(getPasswordStrength('academia')).toBe('weak');
  });

  it('é razoável com 8+ e números', () => {
    expect(getPasswordStrength('academia1')).toBe('fair');
  });

  it('é forte com dois critérios além do tamanho', () => {
    expect(getPasswordStrength('Academia1')).toBe('strong');
    expect(getPasswordStrength('academia-do-bairro')).toBe('strong');
  });
});
