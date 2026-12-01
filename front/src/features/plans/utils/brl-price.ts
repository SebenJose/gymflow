const CENTS_PER_UNIT = 100;
const CENTS_DIGITS = 2;
// Coluna monthly_price_cents é integer no Postgres: valor acima disso estouraria no banco.
export const MAX_PLAN_PRICE_CENTS = 2_147_483_647;
const CURRENCY_PREFIX_PATTERN = /R\$/g;
const WHITESPACE_PATTERN = /\s/g;
const THOUSANDS_SEPARATOR_PATTERN = /\./g;
// Milhar pt-BR (1.290) com vírgula opcional para os centavos (149,9 ou 149,90).
const PRICE_PATTERN = /^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/;

// Converte com inteiros, sem ponto flutuante: "1.290,5" vira 129050 centavos.
// Ponto sem grupo de três dígitos ("149.90") é recusado, pois seria ambíguo.
export function parseBrlToCents(input: string): number | undefined {
  const normalized = input.replace(CURRENCY_PREFIX_PATTERN, '').replace(WHITESPACE_PATTERN, '');
  if (!PRICE_PATTERN.test(normalized)) return undefined;

  const [integerPart = '', fractionPart = ''] = normalized
    .replace(THOUSANDS_SEPARATOR_PATTERN, '')
    .split(',');
  const fractionCents = Number(fractionPart.padEnd(CENTS_DIGITS, '0'));
  const cents = Number(integerPart) * CENTS_PER_UNIT + fractionCents;
  return cents <= MAX_PLAN_PRICE_CENTS ? cents : undefined;
}

// Valor de volta para o campo de texto, no formato que o próprio parser aceita.
export function centsToPriceInput(cents: number): string {
  const units = Math.trunc(cents / CENTS_PER_UNIT);
  const fraction = String(cents % CENTS_PER_UNIT).padStart(CENTS_DIGITS, '0');
  return `${new Intl.NumberFormat('pt-BR').format(units)},${fraction}`;
}
