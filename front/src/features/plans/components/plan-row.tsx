import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatCents } from '@/lib/format';
import type { Plan } from '../schemas/plan-schema';
import { PLAN_STATUS_LABELS, PLAN_STATUS_TONES } from '../utils/plan-status';
import { subscribersSummary } from '../utils/plan-subscribers';

const ICON_BUTTON_CLASSES =
  'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground';
const DANGER_ICON_BUTTON_CLASSES =
  'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-danger transition-colors hover:bg-danger/10';
const SELECTED_ROW_CLASSES = 'bg-primary/5 ring-1 ring-primary ring-inset';

type PlanRowProps = {
  plan: Plan;
  subscribers: string;
  // Plano aberto no painel de edição: a linha fica destacada.
  isSelected: boolean;
  onEdit: (plan: Plan) => void;
  onDelete: (plan: Plan) => void;
};

// No celular, preço, assinantes e status ficam sob o nome; a tabela não cria rolagem horizontal.
export function PlanRow({
  plan,
  subscribers,
  isSelected,
  onEdit,
  onDelete,
}: PlanRowProps): ReactElement {
  const price = formatCents(plan.monthlyPriceCents);
  const statusBadge = (
    <Badge tone={PLAN_STATUS_TONES[plan.status]} dot>
      {PLAN_STATUS_LABELS[plan.status]}
    </Badge>
  );

  return (
    <tr
      aria-current={isSelected || undefined}
      className={`border-t border-border ${isSelected ? SELECTED_ROW_CLASSES : ''}`}
    >
      <td className="w-full max-w-0 px-3 py-3 sm:px-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[15px] font-semibold text-foreground">{plan.name}</span>
            {plan.isFeatured ? (
              <span className="shrink-0">
                <Badge tone="primary">Mais popular</Badge>
              </span>
            ) : null}
          </span>
          <span className="truncate text-[13px] text-muted">
            {plan.description ?? 'Sem descrição'}
          </span>
          <span className="truncate text-[13px] text-muted @2xl:hidden">
            {price} · {subscribersSummary(subscribers)}
          </span>
          <span className="@2xl:hidden">{statusBadge}</span>
        </div>
      </td>
      <td className="hidden px-6 py-3 font-mono text-sm whitespace-nowrap text-foreground tabular-nums @2xl:table-cell">
        {price}
      </td>
      <td className="hidden px-6 py-3 text-sm whitespace-nowrap text-foreground tabular-nums @2xl:table-cell">
        {subscribers}
      </td>
      <td className="hidden px-6 py-3 whitespace-nowrap @2xl:table-cell">{statusBadge}</td>
      <td className="px-3 py-3 whitespace-nowrap sm:px-6">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            aria-label={`Editar plano ${plan.name}`}
            onClick={() => onEdit(plan)}
            className={ICON_BUTTON_CLASSES}
          >
            <Pencil aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`Excluir plano ${plan.name}`}
            onClick={() => onDelete(plan)}
            className={DANGER_ICON_BUTTON_CLASSES}
          >
            <Trash2 aria-hidden="true" className="size-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
