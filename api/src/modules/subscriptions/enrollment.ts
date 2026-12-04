import type { Plan } from '../plans/entities/plan.entity.js';
import { buildBillingSchedule } from './billing-schedule.js';
import type { NewInvoice } from './entities/invoice.entity.js';
import type { NewSubscription } from './entities/subscription.entity.js';
import type { PlanChangeQuote } from './plan-change-billing.js';
import type { SubscriptionStatus } from './subscription-status.js';

export type Enrollment = { data: NewSubscription; invoices: NewInvoice[] };

export type EnrollmentInput = {
  studentId: string;
  plan: Plan;
  unitId: string;
  status: SubscriptionStatus;
};

/** Matrícula que começa em `today` no plano, com todas as mensalidades da vigência. */
export function buildEnrollment(
  today: string,
  { studentId, plan, unitId, status }: EnrollmentInput,
): Enrollment {
  const schedule = buildBillingSchedule(today, plan.durationMonths);
  return {
    data: {
      studentId,
      planId: plan.id,
      unitId,
      status,
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      monthlyPriceCents: plan.monthlyPriceCents,
    },
    invoices: schedule.dueDates.map((dueDate) => ({
      dueDate,
      amountCents: plan.monthlyPriceCents,
    })),
  };
}

/**
 * Matrícula do plano novo numa troca: vale desde `today`, mas as mensalidades seguem o dia de
 * vencimento do aluno, a partir do próximo; a primeira leva a diferença proporcional.
 */
export function buildPlanChangeEnrollment(
  today: string,
  input: EnrollmentInput,
  quote: PlanChangeQuote,
): Enrollment {
  const { data, invoices } = buildEnrollment(quote.nextDueDate, input);
  return {
    data: { ...data, startDate: today },
    invoices: invoices.map((invoice, index) =>
      index === 0 ? { ...invoice, amountCents: quote.firstInvoiceCents } : invoice,
    ),
  };
}
