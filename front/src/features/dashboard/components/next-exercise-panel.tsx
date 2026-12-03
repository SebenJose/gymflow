import { ArrowRight, CircleCheck } from 'lucide-react';
import type { ReactElement } from 'react';
import { LinkButton } from '@/components/ui/link-button';
import type { Exercise } from '@/features/workouts';

type NextExercisePanelProps = {
  exercise: Exercise | undefined;
  href: string;
  actionLabel: string;
};

// "3 séries × 12 · 25 kg · descanso 60s": só o que a ficha prescreve.
function describePrescription(exercise: Exercise): string {
  const parts = [`${exercise.sets} séries × ${exercise.reps}`];
  if (exercise.loadKg !== null) parts.push(`${exercise.loadKg} kg`);
  if (exercise.restSeconds !== null) parts.push(`descanso ${exercise.restSeconds}s`);
  return parts.join(' · ');
}

// Painel à direita do treino de hoje: o próximo exercício e o atalho para a execução.
export function NextExercisePanel({
  exercise,
  href,
  actionLabel,
}: NextExercisePanelProps): ReactElement {
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-background p-5">
      {exercise === undefined ? (
        <div className="flex items-center gap-3">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" />
          <p className="text-sm text-foreground">Todos os exercícios de hoje foram feitos.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-[13px] text-muted">Próximo exercício</p>
          <p className="text-lg font-semibold text-foreground">{exercise.name}</p>
          <p className="text-sm text-muted">{describePrescription(exercise)}</p>
        </div>
      )}
      <LinkButton href={href} variant="primary" className="w-full">
        <ArrowRight aria-hidden="true" className="size-4" />
        {actionLabel}
      </LinkButton>
    </div>
  );
}
