'use client';

import { Dumbbell } from 'lucide-react';
import { useRef, useState, type ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import type { Workout } from '@/features/workouts';
import { getAcademyToday } from '@/lib/academy-time';
import { useLastWorkoutStarts } from '../hooks/use-last-workout-starts';
import { useRowDrag } from '../hooks/use-row-drag';
import { useWorkoutOrder } from '../hooks/use-workout-order';
import { formatLastWorkoutDay, needsUpdate } from '../utils/workout-sequence';
import { WorkoutListItem } from './workout-list-item';

type StudentWorkoutsListProps = {
  studentId: string;
  workouts: readonly Workout[];
  onDelete: (workout: Workout) => void;
};

const countLabel = (count: number): string =>
  count === 1 ? '1 ficha ativa' : `${count} fichas ativas`;

function subtitleOf(
  workout: Workout,
  lastStart: string | undefined,
  today: string,
  hasStarts: boolean,
): string {
  const count = workout.exercises.length;
  const exercises = `${count} ${count === 1 ? 'exercício' : 'exercícios'}`;
  // Sem os treinos carregados (ou com falha), a linha segue só com os exercícios.
  return hasStarts
    ? `${exercises} · último treino: ${formatLastWorkoutDay(lastStart, today)}`
    : exercises;
}

// Lista única na sequência de treino (Treino A, B, C…), reordenável pela alça ou pelo menu ⋯.
export function StudentWorkoutsList({
  studentId,
  workouts,
  onDelete,
}: StudentWorkoutsListProps): ReactElement {
  const [today] = useState(getAcademyToday);
  const order = useWorkoutOrder(studentId, workouts);
  const lastStarts = useLastWorkoutStarts(studentId);
  const listRef = useRef<HTMLOListElement>(null);
  const drag = useRowDrag(listRef, order.move);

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
            subtitle={subtitleOf(
              workout,
              lastStarts?.get(workout.id),
              today,
              lastStarts !== undefined,
            )}
            needsUpdate={needsUpdate(workout.updatedAt, today)}
            position={{ index, count, isDragging: drag.draggingIndex === index }}
            actions={{
              onDragStart: (event) =>
                drag.startDrag(event, index, (wasTap) => {
                  if (!wasTap) order.save();
                }),
              onMove: (to) => order.moveAndSave(index, to),
              onDelete: () => onDelete(workout),
            }}
          />
        ))}
      </ol>
    </section>
  );
}
