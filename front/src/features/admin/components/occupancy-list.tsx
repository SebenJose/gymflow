import { CalendarDays, Lightbulb } from 'lucide-react';
import type { ReactElement } from 'react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { ModalityOccupancy } from '../schemas/overview-schema';

const OCCUPANCY_WINDOW_DAYS = 7;
const PERCENT_MAX = 100;

const SKELETON_ROWS = 5;
const BAR_BASE_CLASSES =
  'h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-transparent [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-surface-2 [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:rounded-full';
// A modalidade mais ocupada destaca-se em primário; as outras ficam em tom neutro.
const TOP_BAR_CLASSES = '[&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary';
const OTHER_BAR_CLASSES = '[&::-webkit-progress-value]:bg-muted [&::-moz-progress-bar]:bg-muted';

type OccupancyListProps = {
  modalities: readonly ModalityOccupancy[] | undefined;
  // Sugestão gerada pela API a partir da lotação; nula quando nenhuma regra se aplica.
  tip: string | null;
  hasError: boolean;
  onRetry: () => void;
};

export function OccupancyList({
  modalities,
  tip,
  hasError,
  onRetry,
}: OccupancyListProps): ReactElement {
  let body: ReactElement;
  if (hasError) {
    body = <ErrorState message="Não foi possível carregar a ocupação" onRetry={onRetry} />;
  } else if (modalities === undefined) {
    body = (
      <div aria-busy="true" className="flex flex-col gap-4 p-6">
        <span className="sr-only">Carregando ocupação</span>
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <Skeleton key={index} className="h-8 w-full" />
        ))}
      </div>
    );
  } else if (modalities.length === 0) {
    body = (
      <EmptyState
        icon={CalendarDays}
        title="Nenhuma aula no período"
        description={`Não há aulas nos últimos ${OCCUPANCY_WINDOW_DAYS} dias.`}
      />
    );
  } else {
    body = (
      <ul className="flex flex-col gap-4 p-6 pt-0">
        {modalities.map((modality, index) => {
          const isTop = index === 0;
          return (
            <li key={modality.name} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-foreground">{modality.name}</span>
                <span
                  className={`font-semibold tabular-nums ${isTop ? 'text-primary' : 'text-foreground'}`}
                >
                  {`${modality.percent}%`}
                </span>
              </div>
              <progress
                value={modality.percent}
                max={PERCENT_MAX}
                aria-label={`Ocupação de ${modality.name}`}
                className={`${BAR_BASE_CLASSES} ${isTop ? TOP_BAR_CLASSES : OTHER_BAR_CLASSES}`}
              />
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <section
      aria-labelledby="occupancy-title"
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <header className="flex flex-col gap-1 p-6">
        <h2 id="occupancy-title" className="text-base font-semibold text-foreground">
          Ocupação por modalidade
        </h2>
        <p className="text-sm text-muted">{`Últimos ${OCCUPANCY_WINDOW_DAYS} dias`}</p>
      </header>
      <div className="flex flex-1 flex-col">{body}</div>
      {tip === null || hasError ? null : (
        <p className="m-6 mt-0 flex gap-3 rounded-xl bg-background p-4 text-sm text-muted">
          <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          {tip}
        </p>
      )}
    </section>
  );
}
