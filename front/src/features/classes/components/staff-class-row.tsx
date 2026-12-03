import { Pencil, Trash2, Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatDate, formatTime } from '@/lib/format';
import { NO_INSTRUCTOR_TEXT } from '../lib/class-place';
import type { GymClass } from '../schemas/class-schema';

const ICON_BUTTON_CLASSES =
  'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground';
const DANGER_ICON_BUTTON_CLASSES =
  'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-danger transition-colors hover:bg-danger/10';
const TEXT_BUTTON_CLASSES =
  'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-sm font-medium text-foreground transition-colors hover:bg-surface-2';

type StaffClassRowProps = {
  gymClass: GymClass;
  onEdit: (gymClass: GymClass) => void;
  onDelete: (gymClass: GymClass) => void;
  onRoster: (gymClass: GymClass) => void;
};

// No celular, data, instrutor e ocupação ficam sob o nome; a tabela não cria rolagem horizontal.
export function StaffClassRow({
  gymClass,
  onEdit,
  onDelete,
  onRoster,
}: StaffClassRowProps): ReactElement {
  const instructorName = gymClass.instructor?.name ?? NO_INSTRUCTOR_TEXT;
  const dateLabel = formatDate(gymClass.startsAt);
  const timeLabel = formatTime(gymClass.startsAt);
  const occupation = `${gymClass.bookedCount}/${gymClass.capacity}`;
  const isFull = gymClass.availableSpots === 0;

  return (
    <tr className="border-t border-border">
      <td className="w-full max-w-0 px-3 py-3 sm:px-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[15px] font-semibold text-foreground">
            {gymClass.name}
          </span>
          <span className="truncate text-[13px] text-muted">
            {dateLabel} às {timeLabel} · {instructorName}
          </span>
          <span className="truncate text-[13px] text-muted lg:hidden">{occupation} vagas</span>
        </div>
      </td>
      <td className="hidden px-6 py-3 text-sm whitespace-nowrap text-foreground lg:table-cell">
        {dateLabel} · {timeLabel}
      </td>
      <td className="hidden px-6 py-3 text-sm whitespace-nowrap text-foreground lg:table-cell">
        {instructorName}
      </td>
      <td className="hidden px-6 py-3 whitespace-nowrap lg:table-cell">
        <div className="flex items-center gap-2">
          <span className="text-sm text-foreground tabular-nums">{occupation}</span>
          {isFull ? <Badge tone="danger">Lotada</Badge> : null}
        </div>
      </td>
      <td className="px-3 py-3 whitespace-nowrap sm:px-6">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            aria-label={`Inscritos na aula ${gymClass.name}`}
            onClick={() => onRoster(gymClass)}
            className={TEXT_BUTTON_CLASSES}
          >
            <Users aria-hidden="true" className="size-4" />
            <span>Inscritos</span>
          </button>
          <button
            type="button"
            aria-label={`Editar aula ${gymClass.name}`}
            onClick={() => onEdit(gymClass)}
            className={ICON_BUTTON_CLASSES}
          >
            <Pencil aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`Excluir aula ${gymClass.name}`}
            onClick={() => onDelete(gymClass)}
            className={DANGER_ICON_BUTTON_CLASSES}
          >
            <Trash2 aria-hidden="true" className="size-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
