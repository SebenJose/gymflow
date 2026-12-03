import { BUSINESS_TIME_ZONE } from '../../common/clock/clock.js';
import { OVERVIEW_WINDOW_DAYS } from './overview-period.js';

const PERCENT = 100;
/** Turma (modalidade + horário) lotada em pelo menos tantos dias da janela sugere abrir outra. */
export const FULL_DAYS_FOR_TIP = 3;
/** Modalidade abaixo deste percentual sugere rever os horários. */
export const LOW_OCCUPANCY_PERCENT = 30;

export type OccupancySession = {
  name: string;
  startsAt: Date;
  capacity: number;
  bookedCount: number;
};

export type ModalityOccupancy = { name: string; percent: number };

export type OccupancySummary = {
  /** Nulo quando não houve aula na janela. */
  averagePercent: number | null;
  modalities: ModalityOccupancy[];
  /** No máximo uma dica, a de maior prioridade; nula quando nenhuma regra se aplica. */
  tip: string | null;
};

const TIME_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  timeZone: BUSINESS_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});

function percentOf(booked: number, capacity: number): number {
  return capacity === 0 ? 0 : Math.round((booked * PERCENT) / capacity);
}

function byName(a: string, b: string): number {
  return a.localeCompare(b, 'pt-BR');
}

function modalitiesOf(sessions: readonly OccupancySession[]): ModalityOccupancy[] {
  const totals = new Map<string, { booked: number; capacity: number }>();
  for (const { name, bookedCount, capacity } of sessions) {
    const total = totals.get(name) ?? { booked: 0, capacity: 0 };
    totals.set(name, { booked: total.booked + bookedCount, capacity: total.capacity + capacity });
  }
  return [...totals]
    .map(([name, total]) => ({ name, percent: percentOf(total.booked, total.capacity) }))
    .sort((a, b) => b.percent - a.percent || byName(a.name, b.name));
}

/** Turma que mais lotou: mesma modalidade no mesmo horário (no fuso da academia). */
function mostFullClass(sessions: readonly OccupancySession[]): string | null {
  const fullDays = new Map<string, number>();
  for (const session of sessions) {
    if (session.capacity === 0 || session.bookedCount < session.capacity) continue;
    const key = `${session.name} das ${TIME_FORMAT.format(session.startsAt)}`;
    fullDays.set(key, (fullDays.get(key) ?? 0) + 1);
  }
  const [top] = [...fullDays].sort((a, b) => b[1] - a[1] || byName(a[0], b[0]));
  if (top === undefined || top[1] < FULL_DAYS_FOR_TIP) return null;
  return `${top[0]} lotou em ${top[1]} dos últimos ${OVERVIEW_WINDOW_DAYS} dias. Considere abrir outra turma.`;
}

function leastOccupied(modalities: readonly ModalityOccupancy[]): string | null {
  const lowest = modalities.at(-1);
  if (lowest === undefined || lowest.percent >= LOW_OCCUPANCY_PERCENT) return null;
  return `${lowest.name} ficou com ${lowest.percent}% de ocupação nos últimos ${OVERVIEW_WINDOW_DAYS} dias. Considere rever os horários.`;
}

/** Ocupação média, por modalidade (a mais ocupada primeiro) e a dica do card. */
export function summarizeOccupancy(sessions: readonly OccupancySession[]): OccupancySummary {
  const capacity = sessions.reduce((total, session) => total + session.capacity, 0);
  const booked = sessions.reduce((total, session) => total + session.bookedCount, 0);
  const modalities = modalitiesOf(sessions);
  return {
    averagePercent: capacity === 0 ? null : percentOf(booked, capacity),
    modalities,
    tip: mostFullClass(sessions) ?? leastOccupied(modalities),
  };
}
