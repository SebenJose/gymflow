import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { Completion } from '@/features/workouts';
import type { UseAsyncResult } from '@/lib/use-async';
import { buildMonthGrid, getTrainedDays, monthStart } from '../utils/month-grid';
import { MonthCalendar } from './month-calendar';

type MonthlyFrequencyProps = {
  today: string | null;
  completions: UseAsyncResult<Completion[]>;
  // null: sem meta definida pela equipe; undefined: perfil ainda não chegou ou falhou.
  monthlyGoal: number | null | undefined;
};

// Conta os dias treinados no mês ("12 treinos · meta 16") e marca cada um no calendário.
export function MonthlyFrequency({
  today,
  completions,
  monthlyGoal,
}: MonthlyFrequencyProps): ReactElement {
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

  // As conclusões podem começar na semana anterior ao mês: o bloco conta só o mês.
  const from = monthStart(today);
  const trainedDays = getTrainedDays(
    (completions.data ?? []).filter((completion) => completion.completedOn >= from),
  );
  const grid = buildMonthGrid(today, trainedDays);
  const count = `${trainedDays.size} ${trainedDays.size === 1 ? 'treino' : 'treinos'}`;
  const countLabel = typeof monthlyGoal === 'number' ? `${count} · meta ${monthlyGoal}` : count;

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-foreground">{`Frequência em ${grid.monthName}`}</h2>
          <p className="text-sm text-muted">{countLabel}</p>
        </div>
        <Link
          href="/historico"
          className="flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
        >
          Ver histórico
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <MonthCalendar grid={grid} />
      <div className="flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-primary" />
          Treinou
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-background" />
          Não treinou
        </span>
      </div>
    </Card>
  );
}
