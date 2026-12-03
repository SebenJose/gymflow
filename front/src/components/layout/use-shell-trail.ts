import type { BreadcrumbItem } from '@/stores/breadcrumb-store';
import type { NavItem } from './nav-config';
import { useCurrentBreadcrumbTrail } from './use-breadcrumb-trail';

/**
 * Trilha completa depois do papel. Sem níveis da página, é só o título do item do menu
 * ("Gestão de planos"); com níveis, eles substituem o título ("Meus treinos › Treino A").
 */
export function useShellTrail(activeItem: NavItem | undefined): readonly BreadcrumbItem[] {
  const pageTrail = useCurrentBreadcrumbTrail();
  if (pageTrail.length > 0) return pageTrail;
  return activeItem === undefined ? [] : [{ label: activeItem.title }];
}
