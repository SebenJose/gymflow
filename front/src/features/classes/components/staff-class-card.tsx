import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { GymClass } from '../schemas/class-schema';

type StaffClassCardProps = {
  gymClass: GymClass;
  isHighlighted: boolean;
  onSelect: (gymClass: GymClass) => void;
  // Na lista do celular não há coluna de horário: o cartão mostra o início.
  timeLabel?: string | undefined;
};

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

// Cartão de lotação da grade: nome, instrutor e sala, inscritos/vagas e "Lotada".
export function StaffClassCard({
  gymClass,
  isHighlighted,
  onSelect,
  timeLabel,
}: StaffClassCardProps): ReactElement {
  const isFull = gymClass.availableSpots === 0;
  const details = [
    gymClass.instructor === null ? 'Sem instrutor' : firstName(gymClass.instructor.name),
    gymClass.room,
  ]
    .filter((detail) => detail !== null)
    .join(' · ');

  return (
    <button
      type="button"
      onClick={() => onSelect(gymClass)}
      aria-label={`Editar aula ${gymClass.name}${timeLabel ? ` às ${timeLabel}` : ''}`}
      className={cn(
        'flex min-h-28 w-full cursor-pointer flex-col justify-between gap-3 rounded-xl border p-3 text-left transition-colors',
        isHighlighted
          ? 'border-primary bg-primary/15'
          : 'border-transparent bg-background hover:border-border-strong',
      )}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        {timeLabel ? (
          <span className="font-mono text-xs text-muted tabular-nums">{timeLabel}</span>
        ) : null}
        <span className="truncate text-sm font-semibold text-foreground">{gymClass.name}</span>
        <span className="truncate text-xs text-muted">{details}</span>
      </span>
      <span className="flex items-center justify-between gap-2 text-xs font-semibold tabular-nums">
        <span className={isFull ? 'text-danger' : 'text-foreground'}>
          {gymClass.bookedCount}/{gymClass.capacity}
        </span>
        {isFull ? <span className="text-danger">Lotada</span> : null}
      </span>
    </button>
  );
}
