import { Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { UseRosterResult } from '../hooks/use-roster';
import { RosterRow } from './roster-row';

const SKELETON_ROW_COUNT = 3;

type RosterListProps = {
  roster: UseRosterResult;
};

// Decide o estado da lista de inscritos (erro, carregando, vazio, lista). Em recarga a lista antiga continua na tela.
export function RosterList({ roster }: RosterListProps): ReactElement {
  if (roster.error) return <ErrorState onRetry={roster.reload} />;

  if (roster.entries === undefined) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (roster.entries.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Nenhum aluno inscrito"
        description="Quando um aluno reservar vaga nesta aula, ele aparece aqui."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {roster.entries.map((entry) => (
        <RosterRow
          key={entry.id}
          entry={entry}
          isPending={roster.pendingIds.has(entry.id)}
          onSetAttendance={(attended) => {
            void roster.setAttendance(entry, attended);
          }}
        />
      ))}
    </ul>
  );
}
