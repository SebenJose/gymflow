'use client';

import { Dumbbell } from 'lucide-react';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import type { Workout } from '@/features/workouts';
import { getAcademyToday } from '@/lib/academy-time';
import { useLastWorkoutStarts } from '../hooks/use-last-workout-starts';
import { useRowDrag } from '../hooks/use-row-drag';
import { useWorkoutOrder } from '../hooks/use-workout-order';
import { formatLastWorkoutDay, mayHaveOlderWorkout, needsUpdate } from '../utils/workout-sequence';
import { WorkoutListItem } from './workout-list-item';

type StudentWorkoutsListProps = {
  studentId: string;
  // Sem nenhum treino, a ficha sem treino recente é "Nunca feito".
  hasEverTrained: boolean;
  workouts: readonly Workout[];
  // A ordem gravada não bate mais com as fichas do aluno: recarrega a lista.
  onOutdated: () => void;
  onDelete: (workout: Workout) => void;
};

const DRAG_HANDLE_SELECTOR = 'button[data-drag-handle]';

const countLabel = (count: number): string =>
  count === 1 ? '1 ficha ativa' : `${count} fichas ativas`;

type SubtitleContext = {
  // Sem os treinos carregados (ou com falha), a linha segue só com os exercícios.
  lastStarts: ReadonlyMap<string, string> | undefined;
  today: string;
  hasEverTrained: boolean;
};

function subtitleOf(
  workout: Workout,
  { lastStarts, today, hasEverTrained }: SubtitleContext,
): string {
  const count = workout.exercises.length;
  const exercises = `${count} ${count === 1 ? 'exercício' : 'exercícios'}`;
  if (lastStarts === undefined) return exercises;
  const mayHaveOlder = mayHaveOlderWorkout(workout.createdAt, today, hasEverTrained);
  const lastDay = formatLastWorkoutDay(lastStarts.get(workout.id), today, mayHaveOlder);
  return `${exercises} · último treino: ${lastDay}`;
}

// Lista única na sequência de treino (Treino A, B, C…), reordenável pela alça ou pelo menu ⋯.
export function StudentWorkoutsList({
  studentId,
  hasEverTrained,
  workouts,
  onOutdated,
  onDelete,
}: StudentWorkoutsListProps): ReactElement {
  const [today] = useState(getAcademyToday);
  const order = useWorkoutOrder(studentId, workouts, onOutdated);
  const lastStarts = useLastWorkoutStarts(studentId);
  const listRef = useRef<HTMLOListElement>(null);
  const drag = useRowDrag(listRef, order.move);
  // Depois de mover pelo teclado ou pelo menu, o foco vai para a alça da ficha na nova posição:
  // a linha muda de lugar no DOM e o navegador solta o foco, e as setas seguem movendo a mesma.
  const pendingFocusIndex = useRef<number | undefined>(undefined);
  const ordered = order.ordered;

  useEffect(() => {
    const index = pendingFocusIndex.current;
    if (index === undefined) return;
    pendingFocusIndex.current = undefined;
    listRef.current?.children[index]?.querySelector<HTMLElement>(DRAG_HANDLE_SELECTOR)?.focus();
  }, [ordered]);

  if (workouts.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Dumbbell}
          title="Nenhuma ficha"
          description="Este aluno ainda não tem fichas. Monte a primeira para começar."
        />
      </Card>
    );
  }

  const count = order.ordered.length;
  return (
    <section
      aria-labelledby="workouts-heading"
      className="rounded-2xl border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
        <h2 id="workouts-heading" className="text-base font-semibold text-foreground">
          {countLabel(count)}
        </h2>
        <p className="text-[13px] text-muted">Ordenadas pela sequência de treino</p>
      </div>
      <ol ref={listRef}>
        {order.ordered.map((workout, index) => (
          <WorkoutListItem
            key={workout.id}
            workout={workout}
            subtitle={subtitleOf(workout, { lastStarts, today, hasEverTrained })}
            needsUpdate={needsUpdate(workout.updatedAt, today)}
            position={{ index, count, isDragging: drag.draggingIndex === index }}
            actions={{
              onDragStart: (event) =>
                drag.startDrag(event, index, (wasTap, wasRefused) => {
                  if (!wasTap && wasRefused !== true) order.save();
                }),
              onMove: (to) => {
                pendingFocusIndex.current = to;
                order.moveAndSave(index, to);
              },
              onDelete: () => onDelete(workout),
            }}
          />
        ))}
      </ol>
    </section>
  );
}
