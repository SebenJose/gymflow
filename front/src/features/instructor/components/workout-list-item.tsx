import { Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { Workout } from '@/features/workouts';
import { formatDate } from '@/lib/format';
import { SECONDARY_LINK_CLASSES } from '../constants/link-classes';

type WorkoutListItemProps = {
  workout: Workout;
  onDelete: (workout: Workout) => void;
};

export function WorkoutListItem({ workout, onDelete }: WorkoutListItemProps): ReactElement {
  const exerciseCount = workout.exercises.length;
  const exerciseLabel = exerciseCount === 1 ? 'exercício' : 'exercícios';

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-base font-semibold break-words text-foreground">{workout.name}</h2>
        <p className="text-sm text-muted">
          {exerciseCount} {exerciseLabel} · Atualizada em {formatDate(workout.updatedAt)}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/instrutor/fichas/${workout.id}`} className={SECONDARY_LINK_CLASSES}>
          <Pencil aria-hidden="true" className="size-4" />
          Editar
          <span className="sr-only">{workout.name}</span>
        </Link>
        <Button variant="danger" onClick={() => onDelete(workout)}>
          <Trash2 aria-hidden="true" className="size-4" />
          Excluir
          <span className="sr-only">{workout.name}</span>
        </Button>
      </div>
    </li>
  );
}
