import type { ReactElement, ReactNode } from 'react';
import { PageHeader } from '@/components/ui/page-header';

type AgendaHeaderProps = {
  // Abas "Agenda / Minhas reservas"; ausentes enquanto o dia da academia não é conhecido.
  actions?: ReactNode | undefined;
};

export function AgendaHeader({ actions }: AgendaHeaderProps): ReactElement {
  return (
    <PageHeader
      title="Aulas coletivas"
      subtitle="Reserve sua vaga. Cancelamentos até 2h antes liberam a vaga para outra pessoa."
      actions={actions}
    />
  );
}
