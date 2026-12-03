import { CalendarCheck, ClipboardList, TrendingUp, type LucideIcon } from 'lucide-react';

// Texto institucional fixo. Os planos vêm da API; aqui só entra o que descreve o produto.

export type LandingStep = {
  title: string;
  description: string;
};

export type LandingNavLink = {
  label: string;
  href: string;
};

export type HeroBenefit = {
  title: string;
  caption: string;
  icon: LucideIcon;
};

export const NAV_LINKS: readonly LandingNavLink[] = [
  { label: 'Recursos', href: '#destaques' },
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Planos', href: '#planos' },
];

export const HERO_BENEFITS: readonly HeroBenefit[] = [
  {
    title: 'Aulas na palma da mão',
    caption: 'Reserve e cancele pelo celular',
    icon: CalendarCheck,
  },
  {
    title: 'Treino feito para você',
    caption: 'Ficha montada pelo seu instrutor',
    icon: ClipboardList,
  },
  { title: 'Evolução à vista', caption: 'Treinos e frequência no histórico', icon: TrendingUp },
];

export const STEPS: readonly LandingStep[] = [
  {
    title: 'Crie sua conta',
    description:
      'Cadastro com e-mail e senha. Seus dados ficam protegidos e só você acessa seu perfil.',
  },
  {
    title: 'Escolha um plano',
    description: 'Compare os planos, veja o que cada um inclui e contrate direto pelo app.',
  },
  {
    title: 'Receba sua ficha',
    description:
      'Seu instrutor monta o treino. Você abre no celular e começa a marcar os exercícios.',
  },
  {
    title: 'Acompanhe a evolução',
    description: 'Frequência, aulas e treinos concluídos ficam no seu histórico, mês a mês.',
  },
];
