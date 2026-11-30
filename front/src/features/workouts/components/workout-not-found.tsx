import { SearchX } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

const BACK_LINK_CLASSES =
  'inline-flex h-10 items-center justify-center rounded-[10px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90';

// Mesma resposta para ficha inexistente e de outro aluno: a API não revela qual dos dois.
export function WorkoutNotFound(): ReactElement {
  return (
    <Card>
      <EmptyState
        icon={SearchX}
        title="Ficha não encontrada"
        description="Ela pode ter sido removida ou não está vinculada à sua conta."
        action={
          <Link href="/treinos" className={BACK_LINK_CLASSES}>
            Voltar para meus treinos
          </Link>
        }
      />
    </Card>
  );
}
