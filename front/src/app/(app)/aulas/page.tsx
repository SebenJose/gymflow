import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { ClassesSchedule } from '@/features/classes';

export const metadata: Metadata = {
  title: 'Aulas coletivas',
};

// Renderizada dentro do shell do grupo (app): a página só compõe, sem outro <main>.
export default function AulasPage(): ReactElement {
  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        title="Aulas coletivas"
        subtitle="Reserve sua vaga. Cancelamentos até 2h antes liberam a vaga para outra pessoa."
      />
      <ClassesSchedule />
    </div>
  );
}
