import { FileX } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { SECONDARY_LINK_CLASSES } from '../constants/link-classes';

export function WorkoutNotFound(): ReactElement {
  return (
    <Card>
      <EmptyState
        icon={FileX}
        title="Ficha não encontrada"
        description="Esta ficha não existe ou o link está incompleto."
        action={
          <Link href="/instrutor/alunos" className={SECONDARY_LINK_CLASSES}>
            Voltar para alunos
          </Link>
        }
      />
    </Card>
  );
}
