import { type PersonSummary, toPersonSummary } from '../../users/dto/person-summary.js';
import { cancellationDeadline } from '../cancellation-deadline.js';
import type { GymClass } from '../entities/gym-class.entity.js';

const MS_PER_MINUTE = 60_000;

type UnitSummary = { id: string; name: string };

/** Espera a aula carregada com `instructor` e `unit`. */
export class ClassResponseDto {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly instructor: PersonSummary | null;
  readonly unit: UnitSummary;
  readonly room: string | null;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly durationMinutes: number;
  readonly capacity: number;
  readonly bookedCount: number;
  readonly availableSpots: number;
  /** Até quando o aluno inscrito pode cancelar a reserva. */
  readonly cancellableUntil: Date;

  constructor(gymClass: GymClass) {
    this.id = gymClass.id;
    this.name = gymClass.name;
    this.description = gymClass.description;
    this.instructor = gymClass.instructor === null ? null : toPersonSummary(gymClass.instructor);
    this.unit = { id: gymClass.unit.id, name: gymClass.unit.name };
    this.room = gymClass.room;
    this.startsAt = gymClass.startsAt;
    this.endsAt = new Date(gymClass.startsAt.getTime() + gymClass.durationMinutes * MS_PER_MINUTE);
    this.durationMinutes = gymClass.durationMinutes;
    this.capacity = gymClass.capacity;
    this.bookedCount = gymClass.bookedCount;
    this.availableSpots = gymClass.capacity - gymClass.bookedCount;
    this.cancellableUntil = cancellationDeadline(gymClass.startsAt);
  }
}
