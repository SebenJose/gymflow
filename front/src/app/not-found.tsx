import { Dumbbell, Map as MapIcon } from 'lucide-react';
import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { StatusActions } from '@/components/layout/status-actions';
import { StatusScreen } from '@/components/ui/status-screen';

export const metadata: Metadata = {
  title: 'Página não encontrada',
};

export default function NotFound(): ReactElement {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center gap-2.5 px-10 py-6">
        <div className="flex size-7 items-center justify-center rounded-lg bg-primary">
          <Dumbbell aria-hidden="true" className="size-4 text-primary-foreground" />
        </div>
        <span className="text-lg font-semibold text-foreground">gymflow</span>
      </header>
      <main className="flex flex-1 flex-col pb-20">
        <StatusScreen
          code="404"
          icon={MapIcon}
          title="Página não encontrada"
          description="O endereço pode ter mudado ou a página foi removida. Confira o link ou volte para o início."
          actions={<StatusActions />}
        />
      </main>
    </div>
  );
}
