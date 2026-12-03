import { renderHook } from '@testing-library/react';
import { Dumbbell } from 'lucide-react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useBreadcrumbStore, type BreadcrumbItem } from '@/stores/breadcrumb-store';
import type { NavItem } from './nav-config';
import { useBreadcrumbTrail } from './use-breadcrumb-trail';
import { useShellTrail } from './use-shell-trail';

const { pathnameMock } = vi.hoisted(() => ({ pathnameMock: vi.fn(() => '/treinos/1') }));

vi.mock('next/navigation', () => ({
  usePathname: (): string => pathnameMock(),
}));

const MY_WORKOUTS: NavItem = {
  label: 'Meus treinos',
  title: 'Meus treinos',
  href: '/treinos',
  icon: Dumbbell,
};
const WORKOUT_TRAIL: readonly BreadcrumbItem[] = [
  { label: 'Meus treinos', href: '/treinos' },
  { label: 'Treino A' },
];

function labelsOf(trail: readonly BreadcrumbItem[]): string[] {
  return trail.map((item) => item.label);
}

describe('trilha de navegação', () => {
  beforeEach(() => {
    pathnameMock.mockReturnValue('/treinos/1');
    useBreadcrumbStore.setState({ pathname: undefined, items: [] });
  });

  it('sem níveis da página, mostra só o título do item do menu', () => {
    const { result } = renderHook(() => useShellTrail(MY_WORKOUTS));
    expect(labelsOf(result.current)).toEqual(['Meus treinos']);
  });

  it('com níveis da página, eles substituem o título', () => {
    renderHook(() => useBreadcrumbTrail(WORKOUT_TRAIL));
    const { result } = renderHook(() => useShellTrail(MY_WORKOUTS));
    expect(labelsOf(result.current)).toEqual(['Meus treinos', 'Treino A']);
  });

  it('enquanto os dados carregam (undefined), não define níveis', () => {
    renderHook(() => useBreadcrumbTrail(undefined));
    expect(useBreadcrumbStore.getState().items).toEqual([]);
  });

  it('ao desmontar a página, a trilha some', () => {
    const page = renderHook(() => useBreadcrumbTrail(WORKOUT_TRAIL));
    page.unmount();
    const { result } = renderHook(() => useShellTrail(MY_WORKOUTS));
    expect(labelsOf(result.current)).toEqual(['Meus treinos']);
  });

  it('trilha de outra rota não aparece', () => {
    renderHook(() => useBreadcrumbTrail(WORKOUT_TRAIL));
    pathnameMock.mockReturnValue('/treinos');
    const { result } = renderHook(() => useShellTrail(MY_WORKOUTS));
    expect(labelsOf(result.current)).toEqual(['Meus treinos']);
  });

  it('nova render com o mesmo conteúdo não regrava o store', () => {
    const setTrail = vi.spyOn(useBreadcrumbStore.getState(), 'setTrail');
    const page = renderHook(({ items }) => useBreadcrumbTrail(items), {
      initialProps: { items: [...WORKOUT_TRAIL] },
    });
    page.rerender({ items: [...WORKOUT_TRAIL] });
    expect(setTrail).toHaveBeenCalledTimes(1);
  });
});
