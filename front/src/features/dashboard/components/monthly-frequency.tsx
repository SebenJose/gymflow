import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { LinkButton } from '@/components/ui/link-button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Completion } from '@/features/workouts';
import type { UseAsyncResult } from '@/lib/use-async';
import { buildMonthGrid, getTrainedDays } from '../utils/month-grid';
import { MonthCalendar } from './month-calendar';

type MonthlyFrequencyProps = {
  today: string | null;
  completions: UseAsyncResult<Completion[]>;
};

// Sem meta: o bloco só conta os dias treinados e marca cada um no calendário.
export function MonthlyFrequency({ today, completions }: MonthlyFrequencyProps): ReactElement {
  if (completions.error !== undefined) {
    return (
      <Card>
        <ErrorState
          message="Não foi possível carregar sua frequência"
          onRetry={completions.reload}
        />
      </Card>
    );
  }

  if (today === null || completions.isLoading) {
    return (
      <Card>
        <div role="status" className="flex flex-col gap-4">
          <span className="sr-only">Carregando sua frequência</span>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-56 w-full" />
        </div>
      </Card>
    );
  }

  const trainedDays = getTrainedDays(completions.data ?? []);
  const grid = buildMonthGrid(today, trainedDays);
  const countLabel = `${trainedDays.size} ${trainedDays.size === 1 ? 'dia treinado' : 'dias treinados'}`;

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-foreground">{`Frequência em ${grid.monthName}`}</h2>
          <p className="text-sm text-muted">{countLabel}</p>
        </div>
        <LinkButton href="/historico" variant="secondary">
          Ver histórico
        </LinkButton>
      </div>
      <MonthCalendar grid={grid} />
      <div className="flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-primary" />
          Treinou
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-surface-2" />
          Não treinou
        </span>
      </div>
    </Card>
  );
}
