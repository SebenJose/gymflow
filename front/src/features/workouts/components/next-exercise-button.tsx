import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';

type NextExerciseButtonProps = {
  exerciseName: string;
  isSaving: boolean;
  onClick: () => void;
};

// Marca o próximo exercício pendente: faz a mesma coisa que o checkbox dele.
export function NextExerciseButton({
  exerciseName,
  isSaving,
  onClick,
}: NextExerciseButtonProps): ReactElement {
  return (
    <Button size="lg" className="w-full" disabled={isSaving} onClick={onClick}>
      <Check aria-hidden="true" className="size-4" />
      Concluir {exerciseName}
    </Button>
  );
}
