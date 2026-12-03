import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import type { ExerciseRowState } from './exercise-row';

// "Salvando…", "Feito" ou o selo "Agora" no próximo exercício pendente.
export function ExerciseRowStatus({
  isCompleted,
  isSaving,
  isNext,
}: ExerciseRowState): ReactElement | null {
  if (isSaving) return <span className="shrink-0 text-xs text-muted">Salvando…</span>;
  if (isCompleted)
    return <span className="shrink-0 text-xs font-semibold text-success">Feito</span>;
  if (isNext) {
    return (
      <Badge tone="primary" dot>
        Agora
      </Badge>
    );
  }
  return null;
}
