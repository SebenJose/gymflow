export type PasswordStrength = 'empty' | 'weak' | 'fair' | 'strong';

const MIN_LENGTH = 8;
const LONG_LENGTH = 12;

// Conta critérios simples: tamanho mínimo, número, letras maiúsculas e minúsculas, símbolo e
// tamanho longo. É só uma dica visual; quem barra senha curta é o schema do formulário.
export function getPasswordStrength(password: string): PasswordStrength {
  if (password.length === 0) return 'empty';
  if (password.length < MIN_LENGTH) return 'weak';

  const criteria = [
    /\d/.test(password),
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /[^A-Za-z0-9]/.test(password),
    password.length >= LONG_LENGTH,
  ];
  const score = criteria.filter(Boolean).length;
  if (score >= 2) return 'strong';
  if (score === 1) return 'fair';
  return 'weak';
}
