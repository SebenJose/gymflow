/** Antecedência mínima para o aluno cancelar a reserva: depois disso a vaga já não costuma ser reocupada. */
export const CANCELLATION_NOTICE_HOURS = 2;

const MS_PER_HOUR = 3_600_000;

/** Último instante em que o aluno ainda pode cancelar a reserva da aula. */
export function cancellationDeadline(startsAt: Date): Date {
  return new Date(startsAt.getTime() - CANCELLATION_NOTICE_HOURS * MS_PER_HOUR);
}
