import type { ButtonVariant } from '@/components/ui/button';
import type { Plan, Subscription } from '../schemas/plan-schema';

const MS_PER_DAY = 86_400_000;

export type PlanAction = { label: string; variant: ButtonVariant };

/** Botão do cartão de um plano, conforme o plano atual do aluno (como no protótipo). */
export function planAction(plan: Plan, currentPriceCents: number | undefined): PlanAction {
  if (currentPriceCents === undefined) return { label: 'Contratar', variant: 'primary' };
  return plan.monthlyPriceCents > currentPriceCents
    ? { label: 'Fazer upgrade', variant: 'primary' }
    : { label: `Mudar para ${plan.name}`, variant: 'secondary' };
}

// Datas da API são dias AAAA-MM-DD; a conta é feita em UTC para não depender do fuso.
function previousDay(isoDate: string): string {
  return new Date(Date.parse(`${isoDate}T00:00:00Z`) - MS_PER_DAY).toISOString().slice(0, 10);
}

/**
 * Último dia de acesso se o aluno cancelar hoje: a véspera do próximo vencimento (a API usa a
 * mesma regra). Sem vencimento futuro, o próximo seria o fim da vigência.
 */
export function accessUntilIfCancelled(subscription: Subscription, today: string): string {
  const next = subscription.invoices.find((invoice) => invoice.dueDate > today);
  return previousDay(next === undefined ? subscription.endDate : next.dueDate);
}

/** Sinal explícito na diferença: "+R$ 46,67" no upgrade, "−R$ 40,00" no downgrade. */
export function signedAmount(cents: number, format: (value: number) => string): string {
  if (cents === 0) return format(0);
  return `${cents > 0 ? '+' : '−'}${format(Math.abs(cents))}`;
}

export type ChangeBlock = 'suspended' | 'late';

/**
 * Por que o aluno não pode trocar nem cancelar sozinho (a API responde 409 nos dois casos):
 * matrícula suspensa ou mensalidade vencida sem pagamento.
 */
export function changeBlockOf(
  subscription: Subscription,
  today: string | null,
): ChangeBlock | undefined {
  if (subscription.status === 'suspended') return 'suspended';
  const isLate =
    today !== null &&
    subscription.invoices.some(
      (invoice) => invoice.status === 'pending' && invoice.dueDate < today,
    );
  return isLate ? 'late' : undefined;
}
