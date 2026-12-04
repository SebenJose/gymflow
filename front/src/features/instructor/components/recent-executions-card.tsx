import { History } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { UseRecentExecutionsResult } from '../hooks/use-recent-executions';
import { ExecutionRow } from './execution-row';
import { LAST_WORKOUT_WINDOW_DAYS } from '../utils/workout-sequence';

type RecentExecutionsCardProps = {
  firstName: string;
  recent: UseRecentExecutionsResult;
};

// "Últimas execuções": o que o aluno registrou nos treinos, como no protótipo.
export function RecentExecutionsCard({
  firstName,
  recent,
}: RecentExecutionsCardProps): ReactElement {
  return (
    <Card>
      <section aria-labelledby="executions-title" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="executions-title" className="text-base font-semibold text-foreground">
            Últimas execuções
          </h2>
          <p className="text-sm text-muted">O que {firstName} registrou nos treinos</p>
        </div>
        {recent.error !== undefined ? (
          <ErrorState message="Não foi possível carregar as execuções" onRetry={recent.reload} />
        ) : recent.executions === undefined ? (
          <div role="status" className="flex flex-col gap-3">
            <span className="sr-only">Carregando as execuções</span>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : recent.executions.length === 0 ? (
          <EmptyState
            icon={History}
            title="Nenhum treino registrado"
            description={`Nada nos últimos ${LAST_WORKOUT_WINDOW_DAYS} dias.`}
          />
        ) : (
          <ul className="flex flex-col divide-y divide-border border-t border-border">
            {recent.executions.map((execution) => (
              <ExecutionRow key={execution.id} execution={execution} />
            ))}
          </ul>
        )}
      </section>
    </Card>
  );
}
