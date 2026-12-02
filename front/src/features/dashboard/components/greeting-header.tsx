import type { ReactElement } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { greetingForHour, formatLongDate } from '../utils/date-labels';

type GreetingHeaderProps = {
  today: string | null;
  firstName: string | undefined;
};

// Sem o dia (antes da hidratação) mostra esqueleto: a saudação depende do relógio.
export function GreetingHeader({ today, firstName }: GreetingHeaderProps): ReactElement {
  if (today === null) {
    return (
      <header className="flex flex-col gap-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
      </header>
    );
  }

  const greeting = greetingForHour(new Date().getHours());
  const name = firstName === undefined ? '' : `, ${firstName}`;

  return <PageHeader title={`${greeting}${name}`} subtitle={formatLongDate(today)} />;
}
