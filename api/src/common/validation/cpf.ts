import { type ValidationOptions, ValidateBy, buildMessage } from 'class-validator';

const CPF_DIGITS = /^\d{11}$/;
const MASKED_CPF = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
const ALL_DIGITS_EQUAL = /^(\d)\1+$/;
const CPF_BASE_LENGTH = 9;
const CHECK_DIGIT_MODULUS = 11;
const IS_CPF = 'isCpf';

/** Tira a máscara `000.000.000-00`; outro valor volta como veio, para a validação recusar. */
export function normalizeCpf(value: unknown): unknown {
  return typeof value === 'string' && MASKED_CPF.test(value) ? value.replace(/\D/g, '') : value;
}

/** CPF só com dígitos, com os dois dígitos verificadores corretos e sem todos os dígitos iguais. */
export function isValidCpf(value: unknown): boolean {
  if (typeof value !== 'string' || !CPF_DIGITS.test(value) || ALL_DIGITS_EQUAL.test(value)) {
    return false;
  }
  const digits = [...value].map(Number);
  const base = digits.slice(0, CPF_BASE_LENGTH);
  const first = checkDigit(base);
  const second = checkDigit([...base, first]);
  return digits[CPF_BASE_LENGTH] === first && digits[CPF_BASE_LENGTH + 1] === second;
}

/** Pesos decrescentes até 2; o dígito é o resto de (soma × 10) por 11, com 10 virando 0. */
function checkDigit(digits: number[]): number {
  const firstWeight = digits.length + 1;
  const sum = digits.reduce((total, digit, index) => total + digit * (firstWeight - index), 0);
  const rest = (sum * 10) % CHECK_DIGIT_MODULUS;
  return rest === 10 ? 0 : rest;
}

/** Valida um CPF já sem máscara (combine com `normalizeCpf` num `@Transform`). */
export function IsCpf(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: IS_CPF,
      validator: {
        validate: (value): boolean => isValidCpf(value),
        defaultMessage: buildMessage(
          (eachPrefix) => `${eachPrefix}$property deve ser um CPF válido`,
          options,
        ),
      },
    },
    options,
  );
}
