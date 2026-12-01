import { CalendarDays } from 'lucide-react';
import type { ReactElement } from 'react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useBookClass } from '../hooks/use-book-class';
import { useClasses } from '../hooks/use-classes';
import { ClassList } from './class-list';
import { ClassListSkeleton } from './class-list-skeleton';
import { WeekFilter } from './week-filter';

const LOAD_ERROR_MESSAGE = 'Não foi possível carregar as aulas';

type WeekScheduleProps = {
  academyToday: string;
};

// Container da semana: junta os hooks de semana e de reserva com os componentes de apresentação.
// Só é montado com o dia da academia, então a primeira busca já sai da semana certa.
export function WeekSchedule({ academyToday }: WeekScheduleProps): ReactElement {
  const week = useClasses(academyToday);
  const reservation = useBookClass(week.reload);

  let content: ReactElement;
  if (week.schedule === undefined) {
    content =
      week.error === undefined ? (
        <ClassListSkeleton />
      ) : (
        <ErrorState message={LOAD_ERROR_MESSAGE} onRetry={week.reload} />
      );
  } else if (week.schedule.days.length === 0) {
    content = (
      <EmptyState
        icon={CalendarDays}
        title="Nenhuma aula nesta semana"
        description="Veja outra semana pelos botões acima."
      />
    );
  } else {
    content = (
      <ClassList
        days={week.schedule.days}
        bookedClassIds={week.schedule.bookedClassIds}
        isPending={reservation.isPending}
        onReserve={reservation.reserve}
        onCancel={reservation.cancel}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <WeekFilter
        label={week.weekLabel}
        onPrevious={week.goToPreviousWeek}
        onNext={week.goToNextWeek}
      />
      {content}
    </div>
  );
}
