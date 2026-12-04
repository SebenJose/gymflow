import {
  Building2,
  CalendarDays,
  ChartColumn,
  CreditCard,
  Dumbbell,
  House,
  IdCard,
  LayoutDashboard,
  type LucideIcon,
  User,
  UserCog,
  Users,
} from 'lucide-react';
import { USER_ROLES, type UserRole } from '@/lib/roles';

export type NavItem = {
  // Sidebar e, quando não há tabLabel, a barra inferior.
  label: string;
  // Rótulo curto só da barra inferior (protótipo: "Treinos" na barra, "Meus treinos" no menu).
  tabLabel?: string;
  // Folha do breadcrumb e título do cabeçalho mobile.
  title: string;
  href: string;
  icon: LucideIcon;
  // Rotas filhas que mantêm o item ativo sem estar sob o href (ex.: /instrutor/fichas para "Alunos").
  extraPrefixes?: readonly string[];
  // Só aluno: Início, Meus treinos, Aulas, Histórico e Perfil.
  inBottomBar?: boolean;
};

export const LOGIN_PATH = '/login';

export const NAV_ITEMS: Record<UserRole, readonly NavItem[]> = {
  student: [
    { label: 'Início', title: 'Início', href: '/inicio', icon: House, inBottomBar: true },
    { label: 'Planos', title: 'Planos', href: '/planos', icon: CreditCard },
    {
      label: 'Meus treinos',
      tabLabel: 'Treinos',
      title: 'Meus treinos',
      href: '/treinos',
      icon: Dumbbell,
      inBottomBar: true,
    },
    {
      label: 'Aulas',
      title: 'Aulas coletivas',
      href: '/aulas',
      icon: CalendarDays,
      inBottomBar: true,
    },
    {
      label: 'Histórico',
      title: 'Histórico',
      href: '/historico',
      icon: ChartColumn,
      inBottomBar: true,
    },
    { label: 'Perfil', title: 'Perfil', href: '/perfil', icon: User, inBottomBar: true },
  ],
  instructor: [
    {
      label: 'Alunos',
      title: 'Meus alunos',
      href: '/instrutor/alunos',
      icon: Users,
      extraPrefixes: ['/instrutor/fichas'],
    },
    { label: 'Aulas', title: 'Gestão de aulas', href: '/equipe/aulas', icon: CalendarDays },
    { label: 'Perfil', title: 'Perfil', href: '/perfil', icon: User },
  ],
  admin: [
    { label: 'Visão geral', title: 'Visão geral', href: '/admin', icon: LayoutDashboard },
    { label: 'Planos', title: 'Gestão de planos', href: '/admin/planos', icon: CreditCard },
    {
      label: 'Matrículas',
      title: 'Matrículas e mensalidades',
      href: '/admin/matriculas',
      icon: IdCard,
    },
    { label: 'Aulas', title: 'Gestão de aulas', href: '/equipe/aulas', icon: CalendarDays },
    { label: 'Unidades', title: 'Unidades', href: '/admin/unidades', icon: Building2 },
    { label: 'Usuários', title: 'Usuários', href: '/admin/usuarios', icon: UserCog },
    { label: 'Perfil', title: 'Perfil', href: '/perfil', icon: User },
  ],
};

type RouteAccess = {
  prefix: string;
  roles: readonly UserRole[];
};

const STUDENT_ONLY: readonly UserRole[] = ['student'];
const STAFF_ONLY: readonly UserRole[] = ['instructor', 'admin'];
const NO_ROLES: readonly UserRole[] = [];

// Rota sem regra aqui fica bloqueada para todos (falha fechada): nova página de (app) precisa ser cadastrada.
const ROUTE_ACCESS: readonly RouteAccess[] = [
  { prefix: '/admin', roles: ['admin'] },
  { prefix: '/instrutor', roles: ['instructor'] },
  { prefix: '/equipe', roles: STAFF_ONLY },
  { prefix: '/inicio', roles: STUDENT_ONLY },
  { prefix: '/planos', roles: STUDENT_ONLY },
  { prefix: '/treinos', roles: STUDENT_ONLY },
  { prefix: '/aulas', roles: STUDENT_ONLY },
  { prefix: '/historico', roles: STUDENT_ONLY },
  { prefix: '/perfil', roles: USER_ROLES },
];

export function isPathWithin(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function getAllowedRoles(pathname: string): readonly UserRole[] {
  const rule = ROUTE_ACCESS.find((access) => isPathWithin(pathname, access.prefix));
  return rule?.roles ?? NO_ROLES;
}

// Vale o prefixo mais específico (href ou extraPrefixes): em /admin/planos só "Planos" fica ativo.
export function findActiveNavItem(
  items: readonly NavItem[],
  pathname: string,
): NavItem | undefined {
  return items
    .flatMap((item) =>
      [item.href, ...(item.extraPrefixes ?? [])]
        .filter((prefix) => isPathWithin(pathname, prefix))
        .map((prefix) => ({ item, length: prefix.length })),
    )
    .sort((a, b) => b.length - a.length)
    .at(0)?.item;
}
