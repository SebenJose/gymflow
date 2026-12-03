import type { PlanSubscribers } from '../schemas/plan-schema';

// Mostrado enquanto a contagem não chegou ou se ela falhou: a tabela não espera por ela.
export const SUBSCRIBERS_UNKNOWN = '—';

// A API só lista planos com alguma matrícula ativa; os demais têm zero.
export function toSubscriberCounts(rows: readonly PlanSubscribers[]): ReadonlyMap<string, number> {
  return new Map(rows.map((row) => [row.planId, row.activeSubscribers]));
}

export function subscribersLabel(
  counts: ReadonlyMap<string, number> | undefined,
  planId: string,
): string {
  if (counts === undefined) return SUBSCRIBERS_UNKNOWN;
  return String(counts.get(planId) ?? 0);
}

// Versão por extenso, usada no celular, onde a coluna "Assinantes" não aparece.
export function subscribersSummary(label: string): string {
  return label === '1' ? '1 assinante' : `${label} assinantes`;
}
