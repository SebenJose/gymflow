import { CalendarPlus, Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { LinkButton } from '@/components/ui/link-button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { greetingForHour, formatLongDate } from '../utils/date-labels';
import { describeWeek } from '../utils/week-summary';

export type WorkoutShortcut = {
  href: string;
  label: string;
};

type GreetingHeaderProps = {
  today: string | null;
  firstName: string | undefined;
  // Dias treinados na semana; undefined enquanto as conclusões carregam.
  weeklyTrainedDays: number | undefined;
  // Atalho para a ficha de hoje; sem ficha, o botão não aparece.
  workoutShortcut: WorkoutShortcut | undefined;
};

// Sem o dia (antes da hidratação) mostra esqueleto: a saudação depende do relógio.
export function GreetingHeader({
  today,
  firstName,
  weeklyTrainedDays,
  workoutShortcut,
}: GreetingHeaderProps): ReactElement {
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
  const week = weeklyTrainedDays === undefined ? '' : ` · ${describeWeek(weeklyTrainedDays)}`;

  return (
    <PageHeader
      title={`${greeting}${name}`}
      subtitle={`${formatLongDate(today)}${week}`}
      actions={
        <>
          <LinkButton href="/aulas" variant="secondary">
            <CalendarPlus aria-hidden="true" className="size-4" />
            Agendar aula
          </LinkButton>
          {workoutShortcut === undefined ? null : (
            <LinkButton href={workoutShortcut.href} variant="primary">
              <Play aria-hidden="true" className="size-4" />
              {workoutShortcut.label}
            </LinkButton>
          )}
        </>
      }
    />
  );
}
