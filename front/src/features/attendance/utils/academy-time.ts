import { ACADEMY_TIME_ZONE, toAcademyDay } from '@/lib/academy-time';
import { shiftIsoDay } from './period';

const TIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: ACADEMY_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
// Meio-dia UTC evita que o dia escape para o anterior ou o seguinte ao formatar.
const DAY_LABEL_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
});

/** Rótulo de uma atividade: "Hoje, 07:42", "Ontem, 18:30" ou "Sáb, 22/11". */
export function formatActivityTime(instant: string, today: string): string {
  const day = toAcademyDay(new Date(instant));
  const time = TIME_FORMATTER.format(new Date(instant));
  if (day === today) return `Hoje, ${time}`;
  if (day === shiftIsoDay(today, -1)) return `Ontem, ${time}`;
  const label = DAY_LABEL_FORMATTER.format(new Date(`${day}T12:00:00Z`)).replace('.', '');
  return `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
}
