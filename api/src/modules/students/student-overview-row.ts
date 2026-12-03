import { SubscriptionStatus } from '../subscriptions/subscription-status.js';
import type { StudentOverview } from './student-overview.js';

// O driver do Postgres devolve linhas sem tipo: cada campo é conferido antes de virar StudentOverview.
type RawRow = Record<string, unknown>;

const SUBSCRIPTION_STATUSES: readonly string[] = Object.values(SubscriptionStatus);

function isRecord(value: unknown): value is RawRow {
  return typeof value === 'object' && value !== null;
}

function isSubscriptionStatus(value: unknown): value is SubscriptionStatus {
  return typeof value === 'string' && SUBSCRIPTION_STATUSES.includes(value);
}

function text(row: RawRow, key: string): string {
  const value = row[key];
  if (typeof value !== 'string') throw new Error(`Resumo de aluno: "${key}" inválido`);
  return value;
}

function nullableText(row: RawRow, key: string): string | null {
  return row[key] === null ? null : text(row, key);
}

function count(row: RawRow, key: string): number {
  const value = row[key];
  if (typeof value !== 'number') throw new Error(`Resumo de aluno: "${key}" inválido`);
  return value;
}

function nullableCount(row: RawRow, key: string): number | null {
  return row[key] === null ? null : count(row, key);
}

function nullableDate(row: RawRow, key: string): Date | null {
  const value = row[key];
  if (value === null) return null;
  if (!(value instanceof Date)) throw new Error(`Resumo de aluno: "${key}" inválido`);
  return value;
}

function bool(row: RawRow, key: string): boolean {
  const value = row[key];
  if (typeof value !== 'boolean') throw new Error(`Resumo de aluno: "${key}" inválido`);
  return value;
}

export function toStudentOverview(row: unknown): StudentOverview {
  if (!isRecord(row)) throw new Error('Resumo de aluno: linha inválida');
  const status = row.subscription_status;
  if (status !== null && !isSubscriptionStatus(status)) {
    throw new Error('Resumo de aluno: "subscription_status" inválido');
  }
  return {
    id: text(row, 'id'),
    name: text(row, 'name'),
    email: text(row, 'email'),
    isActive: bool(row, 'is_active'),
    birthDate: nullableText(row, 'birth_date'),
    monthlyWorkoutGoal: nullableCount(row, 'monthly_workout_goal'),
    planName: nullableText(row, 'plan_name'),
    subscriptionStatus: status,
    workoutCount: count(row, 'workout_count'),
    workoutsUpdatedAt: nullableDate(row, 'workouts_updated_at'),
    lastTrainedAt: nullableDate(row, 'last_trained_at'),
    recentTrainingDays: count(row, 'recent_training_days'),
  };
}
