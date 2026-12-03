import { toCsv } from '@/lib/csv';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { SITUATION_VIEW } from './subscription-situation';
import { toRowView } from './subscription-row-view';

const HEADER = ['Aluno', 'E-mail', 'Plano', 'Unidade', 'Desde', 'Vencimento', 'Valor', 'Matrícula'];

/**
 * CSV das matrículas do filtro atual, na mesma ordem da tabela. O CPF fica de fora: dado pessoal
 * não sai em arquivo que circula fora do sistema.
 */
export function toSubscriptionsCsv(
  subscriptions: readonly AdminSubscription[],
  today: string,
): string {
  const rows = subscriptions.map((subscription) => {
    const view = toRowView(subscription, today);
    return [
      subscription.student.name,
      subscription.student.email,
      subscription.plan.name,
      subscription.unit.name,
      view.since,
      view.dueDate,
      view.amount,
      SITUATION_VIEW[subscription.situation].label,
    ];
  });
  return toCsv(HEADER, rows);
}
