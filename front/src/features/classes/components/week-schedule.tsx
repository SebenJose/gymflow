import { CalendarDays } from 'lucide-react';
import type { ReactElement } from 'react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { useMySubscriptions } from '@/features/plans';
import { useBookClass } from '../hooks/use-book-class';
import { useClasses } from '../hooks/use-classes';
import { CancelBookingDialog } from './cancel-booking-dialog';
import { ClassList } from './class-list';
import { ClassListSkeleton } from './class-list-skeleton';
import { WeekFilter } from './week-filter';

const LOAD_ERROR_MESSAGE = 'Não foi possível carregar as aulas';

type WeekScheduleProps = {
  academyToday: string;
};

// Container da semana: junta os hooks de semana, de reserva e de matrícula com os componentes de apresentação.
// Só é montado com o dia da academia, então a primeira busca já sai da semana certa.
export function WeekSchedule({ academyToday }: WeekScheduleProps): ReactElement {
  const week = useClasses(academyToday);
  const reservation = useBookClass(week.applyBookingChange);
  const subscriptions = useMySubscriptions();
  // Só bloqueia quando a matrícula está comprovadamente não ativa; enquanto carrega ou se falhar, a API decide.
  // Quem cancelou o plano continua reservando até o último dia de acesso.
  const hasKnownNoActiveSubscription =
    subscriptions.error === undefined &&
    subscriptions.data !== undefined &&
    subscriptions.endingSubscription === undefined &&
    !subscriptions.data.some((subscription) => subscription.status === 'active');
  const canReserve = !hasKnownNoActiveSubscription;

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
      <ClassList schedule={week.schedule} canReserve={canReserve} reservation={reservation} />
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
      {reservation.cancelTarget === undefined ? null : (
        <CancelBookingDialog
          isOpen={reservation.isCancelDialogOpen}
          gymClass={reservation.cancelTarget}
          isSubmitting={reservation.isPending(reservation.cancelTarget.id)}
          onKeep={reservation.dismissCancel}
          onConfirm={reservation.confirmCancel}
        />
      )}
    </div>
  );
}
