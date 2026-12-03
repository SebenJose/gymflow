import type { Session } from '../schemas/session-schema';

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const PAD_LENGTH = 2;

function pad(value: number): string {
  return String(value).padStart(PAD_LENGTH, '0');
}

/**
 * Tempo de treino sem as pausas, em segundos. Finalizada, vale o que a API calculou; aberta,
 * conta até `nowMs` (ou até o início da pausa em andamento).
 */
export function elapsedSeconds(session: Session, nowMs: number): number {
  if (session.durationSeconds !== null) return session.durationSeconds;
  const untilMs = session.pausedAt === null ? nowMs : Date.parse(session.pausedAt);
  const elapsed = Math.floor((untilMs - Date.parse(session.startedAt)) / MS_PER_SECOND);
  return Math.max(0, elapsed - session.pausedSeconds);
}

// Cronômetro: "07:42" ou, passando de uma hora, "1:07:42".
export function formatClock(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  const clock = `${pad(minutes)}:${pad(seconds)}`;
  return hours > 0 ? `${hours}:${clock}` : clock;
}

// Duração de um treino finalizado: "45 min", "1 h 05 min". Abaixo de um minuto, "menos de 1 min".
export function formatDuration(totalSeconds: number): string {
  const totalMinutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  if (totalMinutes === 0) return 'menos de 1 min';
  const hours = Math.floor(totalMinutes / SECONDS_PER_MINUTE);
  const minutes = totalMinutes % SECONDS_PER_MINUTE;
  return hours > 0 ? `${hours} h ${pad(minutes)} min` : `${minutes} min`;
}
