import type { ReactElement } from 'react';
import type { Exercise } from '../schemas/workout-schema';

const LOAD_FORMAT = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

type PrescriptionStatsProps = {
  exercise: Exercise;
};

// Séries, repetições e carga prescritas, em três blocos como no protótipo.
export function PrescriptionStats({ exercise }: PrescriptionStatsProps): ReactElement {
  const stats = [
    { label: 'Séries', value: String(exercise.sets) },
    { label: 'Reps', value: String(exercise.reps) },
    {
      label: 'Carga',
      value: exercise.loadKg === null ? 'Corporal' : `${LOAD_FORMAT.format(exercise.loadKg)} kg`,
    },
  ];

  return (
    <dl className="grid grid-cols-3 gap-3">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col gap-1 rounded-xl bg-background px-3.5 py-3">
          <dt className="text-xs text-muted">{stat.label}</dt>
          <dd className="text-xl font-semibold text-foreground">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
