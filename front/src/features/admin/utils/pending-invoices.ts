import type { AdminSubscription } from '../schemas/subscription-schema';

export type PendingInvoice = {
  id: string;
  dueDate: string;
  amountCents: number;
  planName: string;
  isLate: boolean;
};

export type StudentChoice = { id: string; name: string; email: string };

/**
 * Mensalidades a pagar de todas as matrículas do aluno, da mais antiga para a mais nova: as
 * vencidas e a próxima a vencer (as seguintes ainda não interessam no balcão). Inclui as de
 * matrículas encerradas: numa troca de plano, as vencidas continuam cobradas.
 */
export function pendingInvoicesOf(
  subscriptions: readonly AdminSubscription[],
  today: string,
): PendingInvoice[] {
  const pending = subscriptions
    .flatMap((subscription) =>
      subscription.invoices
        .filter((invoice) => invoice.status === 'pending')
        .map((invoice) => ({
          id: invoice.id,
          dueDate: invoice.dueDate,
          amountCents: invoice.amountCents,
          planName: subscription.plan.name,
          // Vencimento é um dia AAAA-MM-DD: a comparação de texto é a de datas.
          isLate: invoice.dueDate < today,
        })),
    )
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate));
  const nextUpcoming = pending.findIndex((invoice) => !invoice.isLate);
  return nextUpcoming === -1 ? pending : pending.slice(0, nextUpcoming + 1);
}

/** Um aluno por linha, na ordem da busca (um aluno pode ter mais de uma matrícula). */
export function studentsOf(subscriptions: readonly AdminSubscription[]): StudentChoice[] {
  const byId = new Map<string, StudentChoice>();
  for (const { student } of subscriptions) {
    if (!byId.has(student.id)) {
      byId.set(student.id, { id: student.id, name: student.name, email: student.email });
    }
  }
  return [...byId.values()];
}
