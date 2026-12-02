import type { OverviewClass } from '../schemas/overview-class-schema';
import type { AdminInvoice, AdminSubscription } from '../schemas/subscription-schema';
import { getInvoiceView, type InvoiceView } from '../utils/subscription-status';

export const UPCOMING_WINDOW_DAYS = 7;
export const OCCUPANCY_WINDOW_DAYS = 7;
export const PERCENT_MAX = 100;

const ISO_DATE_LENGTH = 10;
const COUNT_FORMAT = new Intl.NumberFormat('pt-BR');

export type OverviewRange = { from: string; to: string };

export type UpcomingInvoice = {
  id: string;
  studentName: string;
  planName: string;
  dueDate: string;
  amountCents: number;
  status: AdminInvoice['status'];
  situation: InvoiceView;
};

export type ModalityOccupancy = { name: string; percent: number };

// UTC evita que somar dias mude a data por causa do fuso do navegador.
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, ISO_DATE_LENGTH);
}

export function formatCount(value: number): string {
  return COUNT_FORMAT.format(value);
}

function isActive(subscription: AdminSubscription): boolean {
  return subscription.status === 'active';
}

function isOverdue(invoice: AdminInvoice, today: string): boolean {
  return invoice.status === 'pending' && invoice.dueDate < today;
}

// Vence dentro da janela, ou já venceu sem ser paga: a inadimplência também precisa aparecer para cobrança.
function isUpcoming(invoice: AdminInvoice, today: string, windowEnd: string): boolean {
  if (invoice.status === 'cancelled' || invoice.dueDate > windowEnd) return false;
  return invoice.status === 'pending' || invoice.dueDate >= today;
}

function toUpcomingInvoice(
  subscription: AdminSubscription,
  invoice: AdminInvoice,
  today: string,
): UpcomingInvoice {
  return {
    id: invoice.id,
    studentName: subscription.student.name,
    planName: subscription.plan.name,
    dueDate: invoice.dueDate,
    amountCents: invoice.amountCents,
    status: invoice.status,
    situation: getInvoiceView(invoice, today),
  };
}

export function countActiveSubscriptions(subscriptions: readonly AdminSubscription[]): number {
  return subscriptions.filter(isActive).length;
}

export function sumExpectedRevenueCents(subscriptions: readonly AdminSubscription[]): number {
  return subscriptions
    .filter(isActive)
    .reduce((total, subscription) => total + subscription.monthlyPriceCents, 0);
}

// Conta matrículas ativas com alguma mensalidade pendente já vencida.
export function countDelinquentSubscriptions(
  subscriptions: readonly AdminSubscription[],
  today: string,
): number {
  return subscriptions.filter(
    (subscription) =>
      isActive(subscription) && subscription.invoices.some((invoice) => isOverdue(invoice, today)),
  ).length;
}

export function getUpcomingInvoices(
  subscriptions: readonly AdminSubscription[],
  today: string,
): UpcomingInvoice[] {
  const windowEnd = addDays(today, UPCOMING_WINDOW_DAYS);
  return subscriptions
    .filter((subscription) => subscription.status !== 'cancelled')
    .flatMap((subscription) =>
      subscription.invoices
        .filter((invoice) => isUpcoming(invoice, today, windowEnd))
        .map((invoice) => toUpcomingInvoice(subscription, invoice, today)),
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function toPercent(booked: number, capacity: number): number {
  return capacity === 0 ? 0 : Math.round((booked * PERCENT_MAX) / capacity);
}

// undefined quando não há vagas no período: sem aulas não existe média.
export function getAverageOccupancyPercent(classes: readonly OverviewClass[]): number | undefined {
  const capacity = classes.reduce((total, gymClass) => total + gymClass.capacity, 0);
  if (capacity === 0) return undefined;
  const booked = classes.reduce((total, gymClass) => total + gymClass.bookedCount, 0);
  return toPercent(booked, capacity);
}

// Agrupa por nome da modalidade; a mais ocupada vem primeiro.
export function getModalityOccupancy(classes: readonly OverviewClass[]): ModalityOccupancy[] {
  const totals = new Map<string, { booked: number; capacity: number }>();
  for (const gymClass of classes) {
    const current = totals.get(gymClass.name) ?? { booked: 0, capacity: 0 };
    totals.set(gymClass.name, {
      booked: current.booked + gymClass.bookedCount,
      capacity: current.capacity + gymClass.capacity,
    });
  }
  return [...totals]
    .map(([name, total]) => ({ name, percent: toPercent(total.booked, total.capacity) }))
    .sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name, 'pt-BR'));
}

// Janela inclusiva de OCCUPANCY_WINDOW_DAYS dias que termina hoje.
export function getOccupancyRange(today: string): OverviewRange {
  return { from: addDays(today, -(OCCUPANCY_WINDOW_DAYS - 1)), to: today };
}
