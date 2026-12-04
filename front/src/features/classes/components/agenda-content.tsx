import { CalendarDays } from 'lucide-react';
import type { ReactElement } from 'react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import type { ApiError } from '@/lib/api-error';
import type { AgendaEmptyText, ClassGroup } from '../lib/agenda-groups';
import type { GymClass } from '../schemas/class-schema';
import type { ClassCardBooking } from './class-card-action';
import { ClassGroupList } from './class-group-list';
import { ClassListSkeleton } from './class-list-skeleton';

type AgendaContentProps = {
  load: { isLoaded: boolean; error: ApiError | undefined; reload: () => void };
  groups: readonly ClassGroup[];
  emptyText: AgendaEmptyText;
  toBooking: (gymClass: GymClass) => ClassCardBooking;
};

// Só decide o estado da lista: erro, carregando, vazio ou os grupos de aulas.
export function AgendaContent({
  load,
  groups,
  emptyText,
  toBooking,
}: AgendaContentProps): ReactElement {
  if (!load.isLoaded) {
    return load.error === undefined ? (
      <ClassListSkeleton />
    ) : (
      <ErrorState message="Não foi possível carregar as aulas" onRetry={load.reload} />
    );
  }
  if (groups.length === 0) {
    return (
      <EmptyState icon={CalendarDays} title={emptyText.title} description={emptyText.description} />
    );
  }
  return <ClassGroupList groups={groups} toBooking={toBooking} />;
}
