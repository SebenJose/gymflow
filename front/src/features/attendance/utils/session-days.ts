import { formatDuration, type Session } from '@/features/workouts';
import { toAcademyDay } from '@/lib/academy-time';

/** Chave de um treino num dia: a mesma das conclusões agrupadas em atividades recentes. */
export function workoutDayKey(day: string, workoutId: string | null, workoutName: string): string {
  return `${day}|${workoutId ?? workoutName}`;
}

type SessionDay = { durationSeconds: number; isOpen: boolean };

// Soma os treinos finalizados da mesma ficha no mesmo dia; um aberto marca o dia como em andamento.
function groupSessionDays(sessions: readonly Session[]): Map<string, SessionDay> {
  const days = new Map<string, SessionDay>();
  for (const session of sessions) {
    const key = workoutDayKey(
      toAcademyDay(new Date(session.startedAt)),
      session.workoutId,
      session.workoutName,
    );
    const current = days.get(key) ?? { durationSeconds: 0, isOpen: false };
    days.set(key, {
      durationSeconds: current.durationSeconds + (session.durationSeconds ?? 0),
      isOpen: current.isOpen || session.durationSeconds === null,
    });
  }
  return days;
}

/** Texto do tempo de treino de cada dia: "45 min" ou "em andamento". */
export function describeSessionDays(sessions: readonly Session[]): Map<string, string> {
  const labels = new Map<string, string>();
  for (const [key, day] of groupSessionDays(sessions)) {
    labels.set(key, day.isOpen ? 'em andamento' : formatDuration(day.durationSeconds));
  }
  return labels;
}
