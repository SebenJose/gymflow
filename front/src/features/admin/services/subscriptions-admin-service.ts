import { api } from '@/lib/api-client';
import { planChangePreviewSchema, type PlanChangePreview } from '../schemas/plan-change-schema';
import {
  adminInvoiceSchema,
  adminSubscriptionListSchema,
  changedSubscriptionSchema,
  subscriptionPageSchema,
  subscriptionSummarySchema,
  type AdminInvoice,
  type AdminSubscription,
  type SubscriptionPage,
  type SubscriptionQuery,
  type SubscriptionStatus,
  type SubscriptionSummary,
} from '../schemas/subscription-schema';

const SUBSCRIPTIONS_PATH = '/subscriptions';
const INVOICES_PATH = '/invoices';

type QueryParams = Record<string, string | undefined>;

export type ListQuery = Partial<SubscriptionQuery> & { studentId?: string | undefined };

function toParams({ search, situation, planId, studentId }: ListQuery): QueryParams {
  return {
    search: search === undefined || search === '' ? undefined : search,
    situation: situation === undefined || situation === 'all' ? undefined : situation,
    planId,
    studentId,
  };
}

/** Lista completa (sem paginação): visão geral, exportação em CSV e mensalidades de um aluno. */
export function listSubscriptions(query: ListQuery = {}): Promise<AdminSubscription[]> {
  return api.get(SUBSCRIPTIONS_PATH, adminSubscriptionListSchema, toParams(query));
}

export function searchSubscriptions(
  query: SubscriptionQuery,
  page: number,
  pageSize: number,
): Promise<SubscriptionPage> {
  return api.get(`${SUBSCRIPTIONS_PATH}/search`, subscriptionPageSchema, {
    ...toParams(query),
    page: String(page),
    pageSize: String(pageSize),
  });
}

export function getSubscriptionSummary(planId: string | undefined): Promise<SubscriptionSummary> {
  return api.get(`${SUBSCRIPTIONS_PATH}/summary`, subscriptionSummarySchema, { planId });
}

export function changeSubscriptionStatus(
  subscriptionId: string,
  status: SubscriptionStatus,
): Promise<unknown> {
  return api.patch(
    `${SUBSCRIPTIONS_PATH}/${encodeURIComponent(subscriptionId)}/status`,
    changedSubscriptionSchema,
    { status },
  );
}

export function previewPlanChange(
  subscriptionId: string,
  planId: string,
): Promise<PlanChangePreview> {
  return api.get(
    `${SUBSCRIPTIONS_PATH}/${encodeURIComponent(subscriptionId)}/plan-change-preview`,
    planChangePreviewSchema,
    { planId },
  );
}

/** Troca de plano com diferença proporcional: a API responde a matrícula nova. */
export function changeSubscriptionPlan(subscriptionId: string, planId: string): Promise<unknown> {
  return api.post(
    `${SUBSCRIPTIONS_PATH}/${encodeURIComponent(subscriptionId)}/plan-change`,
    changedSubscriptionSchema,
    { planId },
  );
}

export function payInvoice(invoiceId: string): Promise<AdminInvoice> {
  return api.patch(`${INVOICES_PATH}/${encodeURIComponent(invoiceId)}/pay`, adminInvoiceSchema);
}
