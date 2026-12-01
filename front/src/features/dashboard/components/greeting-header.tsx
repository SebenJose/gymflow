import type { ReactElement } from 'react';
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

  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-[32px]">
        {greeting}
        {name}
      </h1>
      <p className="text-sm text-muted">{formatLongDate(today)}</p>
    </header>
  );
}
