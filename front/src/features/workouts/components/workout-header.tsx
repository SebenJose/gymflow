import { useEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { formatDate } from '@/lib/format';
import type { Workout } from '../schemas/workout-schema';
import { formatWorkoutPlan, formatWorkoutTitle } from '../utils/workout-goal';

type WorkoutHeaderProps = {
  workout: Workout;
  // Todos os exercícios concluídos hoje: o foco vai para o título (ver abaixo).
  isDone: boolean;
  // Controles do treino (começar, pausar, finalizar), ao lado do título.
  actions: ReactNode;
};

// Título da ficha e os controles do treino, como o cabeçalho das outras telas. A volta para
// "Meus treinos" fica no breadcrumb.
export function WorkoutHeader({ workout, isDone, actions }: WorkoutHeaderProps): ReactElement {
  const headingRef = useRef<HTMLHeadingElement>(null);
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
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-semibold text-foreground md:text-[28px]"
        >
          {formatWorkoutTitle(workout)}
        </h1>
        <p className="text-sm text-muted">{meta.filter((part) => part !== null).join(' · ')}</p>
        {workout.notes === null ? null : <p className="text-sm text-muted">{workout.notes}</p>}
      </div>
      {actions}
    </header>
  );
}
