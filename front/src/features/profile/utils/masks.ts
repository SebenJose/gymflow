const PHONE_WITH_NINTH_DIGIT_LENGTH = 11;
const PHONE_LENGTH = 10;
const CPF_LENGTH = 11;

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** "11987654321" → "(11) 98765-4321"; fora de 10 ou 11 dígitos, devolve como veio. */
export function formatPhone(digits: string): string {
  if (digits.length === PHONE_WITH_NINTH_DIGIT_LENGTH) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === PHONE_LENGTH) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return digits;
}

/** "12345678909" → "123.456.789-09"; fora de 11 dígitos, devolve como veio. */
export function formatCpf(digits: string): string {
  if (digits.length !== CPF_LENGTH) return digits;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}
