import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import type { PointerEvent, ReactElement } from 'react';
import { ActionMenu } from '@/components/ui/action-menu';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/link-button';
import { formatWorkoutTitle, type Workout } from '@/features/workouts';
import { formatDayMonth, workoutLetter } from '../utils/workout-sequence';
import { WorkoutDragHandle } from './workout-drag-handle';

export type WorkoutRowPosition = { index: number; count: number; isDragging: boolean };

export type WorkoutRowActions = {
  onDragStart: (event: PointerEvent<HTMLElement>) => void;
  onMove: (to: number) => void;
  onDelete: () => void;
};

type WorkoutListItemProps = {
  workout: Workout;
  // "8 exercícios · último treino: Hoje"
  subtitle: string;
  needsUpdate: boolean;
  position: WorkoutRowPosition;
  actions: WorkoutRowActions;
};

export function WorkoutListItem({
  workout,
  subtitle,
  needsUpdate,
  position: { index, count, isDragging },
  actions: { onDragStart, onMove, onDelete },
}: WorkoutListItemProps): ReactElement {
  const title = formatWorkoutTitle(workout);
  const menuItems = [
    {
      label: 'Mover para cima',
      icon: ArrowUp,
      disabled: index === 0,
      onSelect: () => onMove(index - 1),
    },
    {
      label: 'Mover para baixo',
      icon: ArrowDown,
      disabled: index === count - 1,
      onSelect: () => onMove(index + 1),
    },
    { label: 'Excluir ficha', icon: Trash2, tone: 'danger' as const, onSelect: onDelete },
  ];

  return (
    <li
      className={`flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-border px-4 py-4 transition-colors sm:px-6 ${isDragging ? 'bg-surface-2' : ''}`}
    >
      <div className="flex min-w-0 flex-1 basis-72 items-center gap-3 sm:gap-4">
        <WorkoutDragHandle
          label={title}
          index={index}
          count={count}
          onDragStart={onDragStart}
          onMove={onMove}
        />
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-background text-base font-semibold text-foreground"
        >
          {workoutLetter(index)}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-[15px] font-semibold break-words text-foreground">{title}</h3>
          <p className="text-[13px] text-muted">{subtitle}</p>
        </div>
      </div>
      <div className="flex w-full items-center justify-end gap-3 sm:w-auto sm:gap-4">
        {needsUpdate ? (
          <Badge dot>Atualizar ficha</Badge>
        ) : (
          <span className="text-[13px] text-muted">
            Atualizada em {formatDayMonth(workout.updatedAt)}
          </span>
        )}
        <LinkButton href={`/instrutor/fichas/${workout.id}`} variant="secondary">
          <Pencil aria-hidden="true" className="size-4" />
          Editar
          <span className="sr-only">{workout.name}</span>
        </LinkButton>
        <ActionMenu label={`Ações de ${workout.name}`} items={menuItems} />
      </div>
    </li>
  );
}
