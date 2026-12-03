import { UserRole } from '../../common/types/user-role.js';
import { PlanStatus } from '../../modules/plans/plan-status.js';
import { SubscriptionStatus } from '../../modules/subscriptions/subscription-status.js';
import type { SeedUnitKey } from './seed-units.js';

/** Senha de todos os usuários de exemplo (documentada no README). */
export const SEED_PASSWORD = 'gymflow123';

/**
 * Telefones só com dígitos e CPFs com dígitos verificadores válidos (fictícios): contratar plano
 * exige CPF no perfil, então todos os alunos já têm um. Ana e Bruno têm meta mensal de treinos
 * para o Histórico mostrar o progresso.
 */
export const SEED_USERS = [
  {
    key: 'admin',
    name: 'Administração GymFlow',
    email: 'admin@gymflow.dev',
    role: UserRole.Admin,
    phone: '1133334444',
    birthDate: null,
    cpf: null,
    monthlyWorkoutGoal: null,
  },
  {
    key: 'carla',
    name: 'Carla Mendes',
    email: 'carla@gymflow.dev',
    role: UserRole.Instructor,
    phone: '11987650001',
    birthDate: null,
    cpf: null,
    monthlyWorkoutGoal: null,
  },
  {
    key: 'rafael',
    name: 'Rafael Souza',
    email: 'rafael@gymflow.dev',
    role: UserRole.Instructor,
    phone: null,
    birthDate: null,
    cpf: null,
    monthlyWorkoutGoal: null,
  },
  {
    key: 'ana',
    name: 'Ana Lima',
    email: 'ana@gymflow.dev',
    role: UserRole.Student,
    phone: '11987651111',
    birthDate: '1995-03-14',
    cpf: '12345678909',
    monthlyWorkoutGoal: 12,
  },
  {
    key: 'bruno',
    name: 'Bruno Costa',
    email: 'bruno@gymflow.dev',
    role: UserRole.Student,
    phone: '21998762222',
    birthDate: '1988-11-02',
    cpf: '98765432100',
    monthlyWorkoutGoal: 8,
  },
  {
    key: 'carol',
    name: 'Carolina Alves',
    email: 'carol@gymflow.dev',
    role: UserRole.Student,
    phone: '1132653333',
    birthDate: '2001-07-25',
    cpf: '31415926590',
    monthlyWorkoutGoal: null,
  },
  {
    key: 'diego',
    name: 'Diego Rocha',
    email: 'diego@gymflow.dev',
    role: UserRole.Student,
    phone: '31991234444',
    birthDate: '1979-01-30',
    cpf: '27182818205',
    monthlyWorkoutGoal: null,
  },
] as const;

export type SeedUserKey = (typeof SEED_USERS)[number]['key'];

export const SEED_PLANS = [
  {
    key: 'mensal',
    name: 'Mensal',
    description: 'Acesso livre à musculação e às aulas coletivas, sem fidelidade.',
    monthlyPriceCents: 12990,
    durationMonths: 1,
    status: PlanStatus.Active,
    isFeatured: false,
    benefits: ['Musculação ilimitada', 'Aulas coletivas', 'Ficha de treino digital'],
  },
  {
    key: 'trimestral',
    name: 'Trimestral',
    description: 'Três meses com mensalidade reduzida.',
    monthlyPriceCents: 11490,
    durationMonths: 3,
    status: PlanStatus.Active,
    isFeatured: true,
    benefits: [
      'Tudo do Mensal',
      'Reavaliação com instrutor a cada 60 dias',
      'Agendamento com prioridade',
    ],
  },
  {
    key: 'anual',
    name: 'Anual',
    description: 'Doze meses com o melhor preço por mês.',
    monthlyPriceCents: 8990,
    durationMonths: 12,
    status: PlanStatus.Active,
    isFeatured: false,
    benefits: ['Tudo do Trimestral', 'Avaliação física mensal', 'Convidado 2× por mês'],
  },
  {
    key: 'promo',
    name: 'Promoção de Verão',
    description: 'Campanha encerrada; mantida para histórico.',
    monthlyPriceCents: 7990,
    durationMonths: 3,
    status: PlanStatus.Inactive,
    isFeatured: false,
    benefits: [],
  },
  {
    key: 'estudante',
    name: 'Estudante',
    description: 'Desconto com comprovante de matrícula; ainda em preparação.',
    monthlyPriceCents: 6990,
    durationMonths: 1,
    status: PlanStatus.Draft,
    isFeatured: false,
    benefits: ['Musculação ilimitada', 'Ficha de treino digital'],
  },
] as const;

export type SeedPlanKey = (typeof SEED_PLANS)[number]['key'];

/** `startedDaysAgo` e `paidInvoices` contam a partir de hoje, para os dados não envelhecerem. */
export const SEED_SUBSCRIPTIONS: readonly {
  student: SeedUserKey;
  plan: SeedPlanKey;
  unit: SeedUnitKey;
  status: SubscriptionStatus;
  startedDaysAgo: number;
  paidInvoices: number;
}[] = [
  {
    student: 'ana',
    unit: 'main',
    plan: 'anual',
    status: SubscriptionStatus.Active,
    startedDaysAgo: 65,
    paidInvoices: 3,
  },
  // A segunda mensalidade já venceu e segue pendente: aparece como atrasada.
  {
    student: 'bruno',
    unit: 'downtown',
    plan: 'trimestral',
    status: SubscriptionStatus.Active,
    startedDaysAgo: 40,
    paidInvoices: 1,
  },
  {
    student: 'carol',
    unit: 'main',
    plan: 'mensal',
    status: SubscriptionStatus.Suspended,
    startedDaysAgo: 10,
    paidInvoices: 0,
  },
];
