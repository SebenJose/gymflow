import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { formatDate } from '@/lib/format';
import type { Workout } from '../schemas/workout-schema';
import type { ProgressSummary } from '../utils/progress';
import { formatWorkoutPlan, formatWorkoutTitle } from '../utils/workout-goal';
import { WorkoutProgress } from './workout-progress';

type WorkoutHeaderProps = {
  workout: Workout;
  progress: ProgressSummary;
  // Controles do treino (começar, pausar, finalizar), ao lado do título.
  actions: ReactNode;
};

// O nome do treino fica dentro do card de progresso, como no mobile do design.
export function WorkoutHeader({ workout, progress, actions }: WorkoutHeaderProps): ReactElement {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isDone = progress.total > 0 && progress.completed === progress.total;
  // Começa com o valor da montagem: uma ficha já concluída ao abrir não rouba o foco.
  const wasDoneRef = useRef(isDone);

  // Quando o último exercício é marcado, o botão "Concluir" some; o foco vai para o título
  // para o teclado não cair no body.
  useEffect(() => {
    if (isDone && !wasDoneRef.current) headingRef.current?.focus();
    wasDoneRef.current = isDone;
  }, [isDone]);

  const exerciseCount = workout.exercises.length;
  const meta = [
    `${exerciseCount} ${exerciseCount === 1 ? 'exercício' : 'exercícios'}`,
    formatWorkoutPlan(workout),
    workout.instructor === null ? null : `montado por ${workout.instructor.name}`,
    `atualizado em ${formatDate(workout.updatedAt)}`,
  ];

  return (
    <header className="flex flex-col gap-4">
      <Link
        href="/treinos"
        className="flex w-fit items-center gap-2 rounded-lg text-sm font-medium text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Meus treinos
      </Link>
      <Card className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-xl font-semibold text-foreground md:text-[28px]"
            >
              {formatWorkoutTitle(workout)}
            </h1>
            <p className="text-sm text-muted">{meta.filter((part) => part !== null).join(' · ')}</p>
            {workout.notes === null ? null : <p className="text-sm text-muted">{workout.notes}</p>}
          </div>
          {actions}
        </div>
        <WorkoutProgress progress={progress} />
      </Card>
    </header>
  );
}
