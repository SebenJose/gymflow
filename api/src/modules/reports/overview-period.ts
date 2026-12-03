import { addDays } from '../../common/dates/add-days.js';
import { addMonths } from '../subscriptions/billing-schedule.js';

/** Janela da ocupação e das mensalidades a receber: hoje e os 6 dias anteriores / seguintes. */
export const OVERVIEW_WINDOW_DAYS = 7;

export type MonthRange = { previousStart: string; start: string; nextStart: string };

/** Mês de hoje (e o anterior) em dias `YYYY-MM-DD`, com o fim exclusivo. */
export function monthRange(today: string): MonthRange {
  const start = `${today.slice(0, 7)}-01`;
  return { previousStart: addMonths(start, -1), start, nextStart: addMonths(start, 1) };
}

export type DayRange = { from: string; to: string };

/** Últimos 7 dias, hoje incluído. */
export function occupancyPeriod(today: string): DayRange {
  return { from: addDays(today, -(OVERVIEW_WINDOW_DAYS - 1)), to: today };
}

/** Último dia da janela de mensalidades a receber (hoje + 7). */
export function upcomingWindowEnd(today: string): string {
  return addDays(today, OVERVIEW_WINDOW_DAYS);
}
