import type { Subscription } from '../entities/subscription.entity.js';
import type { SubscriptionStatus } from '../subscription-status.js';
import { InvoiceResponseDto } from './invoice-response.dto.js';

type PlanSummary = { id: string; name: string; durationMonths: number };
type StudentSummary = { id: string; name: string; email: string; cpf: string | null };
type UnitSummary = { id: string; name: string };

/**
 * Espera a matrícula carregada com `plan`, `student`, `unit` e `invoices`. O CPF do aluno vai junto
 * porque só o próprio aluno e o admin chegam a uma matrícula.
 */
export class SubscriptionResponseDto {
  readonly id: string;
  readonly status: SubscriptionStatus;
  readonly startDate: string;
  readonly endDate: string;
  readonly monthlyPriceCents: number;
  readonly plan: PlanSummary;
  readonly student: StudentSummary;
  readonly unit: UnitSummary;
  readonly invoices: InvoiceResponseDto[];
  readonly createdAt: Date;
  /** Cancelada pelo aluno: último dia de acesso; `null` nos demais casos. */
  readonly accessUntil: string | null;

  constructor(subscription: Subscription) {
    const { plan, student, unit } = subscription;
    this.id = subscription.id;
    this.status = subscription.status;
    this.startDate = subscription.startDate;
    this.endDate = subscription.endDate;
    this.monthlyPriceCents = subscription.monthlyPriceCents;
    this.plan = { id: plan.id, name: plan.name, durationMonths: plan.durationMonths };
    this.student = { id: student.id, name: student.name, email: student.email, cpf: student.cpf };
    this.unit = { id: unit.id, name: unit.name };
    this.invoices = subscription.invoices.map((invoice) => new InvoiceResponseDto(invoice));
    this.createdAt = subscription.createdAt;
    this.accessUntil = subscription.accessUntil;
  }
}
