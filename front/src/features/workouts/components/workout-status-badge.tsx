import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import type { WorkoutStatus } from '../utils/workout-history';

const STATUS_VIEW: Record<
  WorkoutStatus,
  { label: string; tone: 'primary' | 'success' | 'neutral' }
> = {
  'in-progress': { label: 'Em andamento', tone: 'primary' },
  done: { label: 'Concluído', tone: 'success' },
  incomplete: { label: 'Incompleto', tone: 'neutral' },
  'not-started': { label: 'Não iniciado', tone: 'neutral' },
};

type WorkoutStatusBadgeProps = {
  status: WorkoutStatus;
};

export function WorkoutStatusBadge({ status }: WorkoutStatusBadgeProps): ReactElement {
  const view = STATUS_VIEW[status];
  return (
    <Badge tone={view.tone} dot>
      {view.label}
    </Badge>
  );
}
