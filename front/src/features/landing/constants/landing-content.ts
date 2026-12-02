import { ClipboardList, Dumbbell, IdCard, type LucideIcon } from 'lucide-react';

// Texto institucional fixo. Números ou depoimentos de demonstração não entram aqui: dado real vem da API.

export type ProfileHighlight = {
  role: string;
  title: string;
  items: readonly string[];
  icon: LucideIcon;
};

export type LandingStep = {
  title: string;
  description: string;
};

export type LandingNavLink = {
  label: string;
  href: string;
};

export const NAV_LINKS: readonly LandingNavLink[] = [
  { label: 'Recursos', href: '#recursos' },
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Planos', href: '#planos' },
];

export const HERO_STATS: readonly { caption: string; value: string }[] = [
  { caption: 'perfis: aluno, instrutor e admin', value: '3' },
  { caption: 'vagas em aulas coletivas', value: 'Tempo real' },
  { caption: 'sistema para a academia inteira', value: '1' },
];

export const PROFILE_HIGHLIGHTS: readonly ProfileHighlight[] = [
  {
    role: 'Aluno',
    title: 'Treina com a ficha na mão',
    icon: Dumbbell,
    items: [
      'Contrata e acompanha o plano',
      'Vê a ficha montada pelo instrutor',
      'Marca aulas coletivas',
      'Consulta o histórico de frequência',
    ],
  },
  {
    role: 'Instrutor',
    title: 'Monta treinos sem papel',
    icon: ClipboardList,
    items: [
      'Lista os alunos que acompanha',
      'Cria fichas com séries, carga e descanso',
      'Atualiza a ficha conforme a evolução',
    ],
  },
  {
    role: 'Administrador',
    title: 'Enxerga a academia toda',
    icon: IdCard,
    items: [
      'Cadastra e edita planos',
      'Controla mensalidades e inadimplência',
      'Gerencia a situação das matrículas',
      'Define aulas, horários e vagas',
    ],
  },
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
      'Seu instrutor monta o treino. Você abre no celular e marca os exercícios conforme faz.',
  },
  {
    title: 'Acompanhe a evolução',
    description: 'Frequência, aulas e treinos concluídos ficam no seu histórico, mês a mês.',
  },
];
