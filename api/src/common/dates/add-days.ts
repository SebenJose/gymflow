const MS_PER_DAY = 86_400_000;

/** Soma (ou subtrai, com `days` negativo) dias a uma data `YYYY-MM-DD`. */
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return new Date(date.getTime() + days * MS_PER_DAY).toISOString().slice(0, 10);
}
