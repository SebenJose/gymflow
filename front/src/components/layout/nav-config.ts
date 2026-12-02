import {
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
  label: string;
  href: string;
  icon: LucideIcon;
};

export const LOGIN_PATH = '/login';
export const FORBIDDEN_PATH = '/sem-permissao';

export const NAV_ITEMS: Record<UserRole, readonly NavItem[]> = {
  student: [
    { label: 'Início', href: '/inicio', icon: House },
    { label: 'Planos', href: '/planos', icon: CreditCard },
    { label: 'Meus treinos', href: '/treinos', icon: Dumbbell },
    { label: 'Aulas', href: '/aulas', icon: CalendarDays },
    { label: 'Histórico', href: '/historico', icon: ChartColumn },
    { label: 'Perfil', href: '/perfil', icon: User },
  ],
  instructor: [
    { label: 'Alunos', href: '/instrutor/alunos', icon: Users },
    { label: 'Aulas', href: '/equipe/aulas', icon: CalendarDays },
    { label: 'Perfil', href: '/perfil', icon: User },
  ],
  admin: [
    { label: 'Visão geral', href: '/admin', icon: LayoutDashboard },
    { label: 'Planos', href: '/admin/planos', icon: CreditCard },
    { label: 'Matrículas', href: '/admin/matriculas', icon: IdCard },
    { label: 'Usuários', href: '/admin/usuarios', icon: UserCog },
    { label: 'Aulas', href: '/equipe/aulas', icon: CalendarDays },
    { label: 'Perfil', href: '/perfil', icon: User },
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
  { prefix: FORBIDDEN_PATH, roles: USER_ROLES },
];

export function isPathWithin(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function getAllowedRoles(pathname: string): readonly UserRole[] {
  const rule = ROUTE_ACCESS.find((access) => isPathWithin(pathname, access.prefix));
  return rule?.roles ?? NO_ROLES;
}

// Vale o href mais específico: em /admin/planos só "Planos" fica ativo, não "Visão geral".
export function findActiveNavItem(
  items: readonly NavItem[],
  pathname: string,
): NavItem | undefined {
  return items
    .filter((item) => isPathWithin(pathname, item.href))
    .sort((a, b) => b.href.length - a.href.length)
    .at(0);
}
