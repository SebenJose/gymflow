const CPF_DIGITS = /^\d{11}$/;
const ALL_DIGITS_EQUAL = /^(\d)\1+$/;
const CPF_BASE_LENGTH = 9;
const CHECK_DIGIT_MODULUS = 11;
const CHECK_DIGIT_TEN = 10;

// Pesos decrescentes até 2; o dígito é o resto de (soma × 10) por 11, com 10 virando 0.
function checkDigit(digits: readonly number[]): number {
  const firstWeight = digits.length + 1;
  const sum = digits.reduce((total, digit, index) => total + digit * (firstWeight - index), 0);
  const rest = (sum * CHECK_DIGIT_TEN) % CHECK_DIGIT_MODULUS;
  return rest === CHECK_DIGIT_TEN ? 0 : rest;
}

/**
 * Mesma regra da API (api/src/common/validation/cpf.ts): 11 dígitos, verificadores corretos e
 * nem todos iguais. Validar aqui só evita a ida ao servidor para um erro de digitação.
 */
export function isValidCpf(digitsOnly: string): boolean {
  if (!CPF_DIGITS.test(digitsOnly) || ALL_DIGITS_EQUAL.test(digitsOnly)) return false;
  const digits = [...digitsOnly].map(Number);
  const base = digits.slice(0, CPF_BASE_LENGTH);
  const first = checkDigit(base);
  const second = checkDigit([...base, first]);
  return digits[CPF_BASE_LENGTH] === first && digits[CPF_BASE_LENGTH + 1] === second;
}
