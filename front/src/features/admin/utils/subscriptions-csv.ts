import { toCsv } from '@/lib/csv';
import type { AdminSubscription } from '../schemas/subscription-schema';
import { SITUATION_VIEW } from './subscription-situation';
import { toRowView } from './subscription-row-view';

const HEADER = [
  'Aluno',
  'E-mail',
  'CPF',
  'Plano',
  'Unidade',
  'Desde',
  'Vencimento',
  'Valor',
  'Matrícula',
];

/** CSV das matrículas do filtro atual, na mesma ordem e com as mesmas colunas da tabela. */
export function toSubscriptionsCsv(
  subscriptions: readonly AdminSubscription[],
  today: string,
): string {
  const rows = subscriptions.map((subscription) => {
    const view = toRowView(subscription, today);
    return [
      subscription.student.name,
      subscription.student.email,
      subscription.student.cpf ?? '',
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
