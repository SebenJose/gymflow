import { shiftIsoDay } from './period';

// Mesma zona da API (BUSINESS_TIME_ZONE) e de getAcademyToday: o dia de uma atividade é o da academia.
const ACADEMY_TIME_ZONE = 'America/Sao_Paulo';

// en-CA devolve AAAA-MM-DD, o formato dos dias comparados com "hoje".
const DAY_KEY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: ACADEMY_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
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

/** Rótulo de uma atividade: "Hoje, 07:42", "Ontem, 18:30" ou "sáb., 22/11". */
export function formatActivityTime(instant: string, today: string): string {
  const day = DAY_KEY_FORMATTER.format(new Date(instant));
  const time = TIME_FORMATTER.format(new Date(instant));
  if (day === today) return `Hoje, ${time}`;
  if (day === shiftIsoDay(today, -1)) return `Ontem, ${time}`;
  return DAY_LABEL_FORMATTER.format(new Date(`${day}T12:00:00Z`));
}
