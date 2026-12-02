import { FileX } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { LinkButton } from '@/components/ui/link-button';

export function WorkoutNotFound(): ReactElement {
  return (
    <Card>
      <EmptyState
        icon={FileX}
        title="Ficha não encontrada"
        description="Esta ficha não existe ou o link está incompleto."
        action={
          <LinkButton href="/instrutor/alunos" variant="secondary">
            Voltar para alunos
          </LinkButton>
        }
      />
    </Card>
  );
}
