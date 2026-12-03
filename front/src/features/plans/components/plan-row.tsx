import { Pencil, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatCents } from '@/lib/format';
import type { Plan } from '../schemas/plan-schema';
import { PLAN_STATUS_LABELS, PLAN_STATUS_TONES, statusToggle } from '../utils/plan-status';

const ICON_BUTTON_CLASSES =
  'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40';
const DANGER_ICON_BUTTON_CLASSES =
  'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-danger transition-colors hover:bg-danger/10';

type PlanRowProps = {
  plan: Plan;
  isToggling: boolean;
  onEdit: (plan: Plan) => void;
  onToggle: (plan: Plan) => void;
  onDelete: (plan: Plan) => void;
};

function formatDuration(months: number): string {
  return months === 1 ? '1 mês' : `${months} meses`;
}

// No celular, preço e duração ficam sob o nome; a tabela não cria rolagem horizontal.
export function PlanRow({
  plan,
  isToggling,
  onEdit,
  onToggle,
  onDelete,
}: PlanRowProps): ReactElement {
  const price = formatCents(plan.monthlyPriceCents);
  const duration = formatDuration(plan.durationMonths);
  const toggleLabel = `${statusToggle(plan).label} plano ${plan.name}`;
  const ToggleIcon = plan.status === 'active' ? ToggleRight : ToggleLeft;
  const statusBadge = (
    <Badge tone={PLAN_STATUS_TONES[plan.status]} dot>
      {PLAN_STATUS_LABELS[plan.status]}
    </Badge>
  );

  return (
    <tr className="border-t border-border">
      <td className="w-full max-w-0 px-3 py-3 sm:px-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[15px] font-semibold text-foreground">{plan.name}</span>
            {plan.isFeatured ? <Badge tone="primary">Mais popular</Badge> : null}
          </span>
          <span className="truncate text-[13px] text-muted">
            {plan.description ?? 'Sem descrição'}
          </span>
          <span className="truncate text-[13px] text-muted lg:hidden">
            {price} · {duration}
          </span>
          <span className="lg:hidden">{statusBadge}</span>
        </div>
      </td>
      <td className="hidden px-6 py-3 text-sm whitespace-nowrap text-foreground tabular-nums lg:table-cell">
        {price}
      </td>
      <td className="hidden px-6 py-3 text-sm whitespace-nowrap text-foreground lg:table-cell">
        {duration}
      </td>
      <td className="hidden px-6 py-3 whitespace-nowrap lg:table-cell">{statusBadge}</td>
      <td className="px-3 py-3 whitespace-nowrap sm:px-6">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            aria-label={toggleLabel}
            aria-busy={isToggling || undefined}
            aria-disabled={isToggling || undefined}
            onClick={() => {
              if (!isToggling) onToggle(plan);
            }}
            className={ICON_BUTTON_CLASSES}
          >
            <ToggleIcon aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`Editar plano ${plan.name}`}
            disabled={isToggling}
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
