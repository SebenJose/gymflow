import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import type { Unit } from '../schemas/unit-schema';

const ICON_BUTTON_CLASSES =
  'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground';
const DANGER_ICON_BUTTON_CLASSES =
  'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-danger transition-colors hover:bg-danger/10';
const SELECTED_ROW_CLASSES = 'bg-primary/5 ring-1 ring-primary ring-inset';

type UnitRowProps = {
  unit: Unit;
  // Unidade aberta no painel de edição: a linha fica destacada.
  isSelected: boolean;
  onEdit: (unit: Unit) => void;
  onDelete: (unit: Unit) => void;
};

// No celular, a situação fica sob o nome; a tabela não cria rolagem horizontal.
export function UnitRow({ unit, isSelected, onEdit, onDelete }: UnitRowProps): ReactElement {
  const statusBadge = (
    <Badge tone={unit.isActive ? 'success' : 'neutral'} dot>
      {unit.isActive ? 'Ativa' : 'Desativada'}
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
            <span className="truncate text-[15px] font-semibold text-foreground">{unit.name}</span>
            {unit.isDefault ? (
              <span className="shrink-0">
                <Badge tone="primary">Padrão</Badge>
              </span>
            ) : null}
          </span>
          <span className="truncate text-[13px] text-muted">{unit.address ?? 'Sem endereço'}</span>
          <span className="pt-1 @2xl:hidden">{statusBadge}</span>
        </div>
      </td>
      <td className="hidden px-6 py-3 whitespace-nowrap @2xl:table-cell">{statusBadge}</td>
      <td className="px-3 py-3 whitespace-nowrap sm:px-6">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            aria-label={`Editar unidade ${unit.name}`}
            onClick={() => onEdit(unit)}
            className={ICON_BUTTON_CLASSES}
          >
            <Pencil aria-hidden="true" className="size-4" />
          </button>
          {/* A padrão não pode ser excluída (a API responde 409): o botão nem aparece. */}
          {unit.isDefault ? null : (
            <button
              type="button"
              aria-label={`Excluir unidade ${unit.name}`}
              onClick={() => onDelete(unit)}
              className={DANGER_ICON_BUTTON_CLASSES}
            >
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
