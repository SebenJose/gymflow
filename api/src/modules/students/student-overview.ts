import type { SubscriptionStatus } from '../subscriptions/subscription-status.js';

/** Resumo de um aluno para a equipe: plano, fichas e quanto ele tem treinado. */
export type StudentOverview = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  /** AAAA-MM-DD, para a equipe ver a idade; `null` se o aluno não informou. */
  birthDate: string | null;
  /** Meta de treinos por mês definida pela equipe; `null` sem meta. */
  monthlyWorkoutGoal: number | null;
  /** Plano da matrícula vigente (ativa ou suspensa); `null` sem matrícula. */
  planName: string | null;
  subscriptionStatus: SubscriptionStatus | null;
  workoutCount: number;
  /** Última alteração em qualquer ficha do aluno; `null` sem fichas. */
  workoutsUpdatedAt: Date | null;
  /** Último exercício concluído; `null` se nunca treinou. */
  lastTrainedAt: Date | null;
  /** Dias distintos com exercício concluído na janela recente. */
  recentTrainingDays: number;
};
