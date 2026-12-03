const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const CENTS_PER_UNIT = 100;
const NO_BREAK_SPACE = / /g;

/** `2026-12-05` → `05/12/2026`, sem passar por Date (o dia não depende do fuso). */
export function formatDay(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function formatBrl(cents: number): string {
  return BRL.format(cents / CENTS_PER_UNIT).replace(NO_BREAK_SPACE, ' ');
}
