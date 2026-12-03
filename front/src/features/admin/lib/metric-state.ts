import type { UseAsyncResult } from '@/lib/use-async';
import type { Trend } from '../utils/overview-view';

export type MetricReady = {
  value: string;
  // Tendência colorida (+38 este mês) ou texto neutro (média dos últimos 7 dias).
  trend?: Trend | undefined;
};

export type MetricState = { status: 'loading' } | ({ status: 'ready' } & MetricReady);

// O erro não chega aqui: a Visão geral troca os cartões por um único estado de erro.
export function toMetricState<T>(
  result: UseAsyncResult<T>,
  toReady: (data: T) => MetricReady,
): MetricState {
  if (result.data === undefined) return { status: 'loading' };
  return { status: 'ready', ...toReady(result.data) };
}
