import type { UseAsyncResult } from '@/lib/use-async';
import type { Trend } from '../utils/overview-view';

export type MetricReady = {
  value: string;
  // Tendência colorida (+38 este mês) ou texto neutro (média dos últimos 7 dias).
  trend?: Trend | undefined;
};

export type MetricState =
  { status: 'loading' } | { status: 'error' } | ({ status: 'ready' } & MetricReady);

// Erro vence dado antigo: um recarregamento que falhou não mostra número desatualizado como válido.
export function toMetricState<T>(
  result: UseAsyncResult<T>,
  toReady: (data: T) => MetricReady,
): MetricState {
  if (result.error !== undefined) return { status: 'error' };
  if (result.data === undefined) return { status: 'loading' };
  return { status: 'ready', ...toReady(result.data) };
}
