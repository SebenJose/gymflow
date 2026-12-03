import { ArrowRight, CalendarDays } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { LinkButton } from '@/components/ui/link-button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Booking } from '@/features/classes';
import type { UseAsyncResult } from '@/lib/use-async';
import { UpcomingClassItem } from './upcoming-class-item';

type UpcomingClassesProps = {
  today: string | null;
  upcoming: UseAsyncResult<Booking[]>;
};

const SCHEDULE_LINK_CLASSES =
  'flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary/80';

export function UpcomingClasses({ today, upcoming }: UpcomingClassesProps): ReactElement {
  if (upcoming.error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar suas aulas" onRetry={upcoming.reload} />
      </Card>
    );
  }

  if (today === null || upcoming.isLoading) {
    return (
      <Card>
        <div role="status" className="flex flex-col gap-3">
          <span className="sr-only">Carregando suas aulas</span>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </Card>
    );
  }

  const bookings = upcoming.data ?? [];

  if (bookings.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={CalendarDays}
          title="Nenhuma aula marcada"
          description="Reserve uma vaga na agenda de aulas da semana."
          action={
            <LinkButton href="/aulas" variant="primary">
              Ver agenda
            </LinkButton>
          }
        />
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Próximas aulas</h2>
        <Link href="/aulas" className={SCHEDULE_LINK_CLASSES}>
          Ver agenda
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <ul className="flex flex-col gap-1">
        {bookings.map((booking) => (
          <UpcomingClassItem key={booking.id} booking={booking} today={today} />
        ))}
      </ul>
    </Card>
  );
}
