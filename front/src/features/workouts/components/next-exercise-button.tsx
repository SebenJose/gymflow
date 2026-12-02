import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';

type NextExerciseButtonProps = {
  exerciseName: string;
  isDisabled: boolean;
  onClick: () => void;
};

// Marca o próximo exercício pendente: faz a mesma coisa que o checkbox dele.
// Desabilitado enquanto qualquer exercício salva: o próximo pode mudar quando o salvamento
// terminar, então um toque agora marcaria o exercício errado.
export function NextExerciseButton({
  exerciseName,
  isDisabled,
  onClick,
}: NextExerciseButtonProps): ReactElement {
  return (
    <Button size="lg" className="w-full" disabled={isDisabled} onClick={onClick}>
      <Check aria-hidden="true" className="size-4" />
      Concluir {exerciseName}
    </Button>
  );
}
