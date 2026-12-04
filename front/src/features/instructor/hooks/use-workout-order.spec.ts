import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Workout } from '@/features/workouts';
import { ApiError } from '@/lib/api-error';
import { useWorkoutOrder } from './use-workout-order';

const { reorderMock, toastErrorMock } = vi.hoisted(() => ({
  reorderMock: vi.fn(),
  toastErrorMock: vi.fn(),
}));

vi.mock('../services/instructor-service', () => ({ reorderStudentWorkouts: reorderMock }));
vi.mock('@/stores/toast-store', () => ({ toast: { error: toastErrorMock } }));

const workout = (id: string): Workout => ({
  id,
  student: { id: 's1', name: 'Ana Lima' },
  instructor: null,
  name: `Treino ${id}`,
  notes: null,
  focus: null,
  goal: null,
  weeklyFrequency: null,
  exercises: [],
  createdAt: '2026-11-01T12:00:00.000Z',
  updatedAt: '2026-11-01T12:00:00.000Z',
});
const workouts = [workout('a'), workout('b'), workout('c')];
const ids = (list: readonly Workout[]): string[] => list.map((item) => item.id);

describe('useWorkoutOrder', () => {
  beforeEach(() => {
    reorderMock.mockReset();
    toastErrorMock.mockReset();
  });

  it('move na tela e grava a nova ordem', async () => {
    reorderMock.mockResolvedValue([]);
    const { result } = renderHook(() => useWorkoutOrder('s1', workouts, vi.fn()));

    await act(async () => result.current.moveAndSave(0, 2));

    expect(ids(result.current.ordered)).toEqual(['b', 'c', 'a']);
    expect(reorderMock).toHaveBeenCalledWith('s1', ['b', 'c', 'a']);
  });

  it('arrastar só grava ao soltar, e soltar sem mudança não grava', async () => {
    reorderMock.mockResolvedValue([]);
    const { result } = renderHook(() => useWorkoutOrder('s1', workouts, vi.fn()));

    act(() => result.current.move(0, 1));
    act(() => result.current.move(1, 2));
    expect(reorderMock).not.toHaveBeenCalled();
    await act(async () => result.current.save());
    expect(reorderMock).toHaveBeenCalledTimes(1);
    expect(reorderMock).toHaveBeenCalledWith('s1', ['b', 'c', 'a']);

    await act(async () => result.current.save());
    expect(reorderMock).toHaveBeenCalledTimes(1);
  });

  it('com uma gravação em curso, grava depois só a ordem mais recente', async () => {
    let finishFirst: (value: Workout[]) => void = () => undefined;
    reorderMock
      .mockImplementationOnce(() => new Promise<Workout[]>((resolve) => (finishFirst = resolve)))
      .mockResolvedValue([]);
    const { result } = renderHook(() => useWorkoutOrder('s1', workouts, vi.fn()));

    act(() => result.current.moveAndSave(0, 1));
    act(() => result.current.moveAndSave(1, 2));
    act(() => result.current.moveAndSave(2, 0));
    await act(async () => finishFirst([]));

    // A primeira gravação estava em curso; das duas mudanças seguintes, só a última é gravada.
    expect(reorderMock.mock.calls.map((call: unknown[]) => call[1])).toEqual([
      ['b', 'a', 'c'],
      ['a', 'b', 'c'],
    ]);
  });

  it('com a lista mudada em outro lugar (409), volta a ordem e recarrega as fichas', async () => {
    reorderMock.mockRejectedValue(
      new ApiError(409, 'A nova ordem deve conter exatamente as fichas'),
    );
    const onOutdated = vi.fn();
    const { result } = renderHook(() => useWorkoutOrder('s1', workouts, onOutdated));

    await act(async () => result.current.moveAndSave(0, 2));

    expect(onOutdated).toHaveBeenCalledTimes(1);
    expect(ids(result.current.ordered)).toEqual(['a', 'b', 'c']);
  });

  it('outros erros não recarregam a lista', async () => {
    reorderMock.mockRejectedValue(new ApiError(400, 'Lista inválida'));
    const onOutdated = vi.fn();
    const { result } = renderHook(() => useWorkoutOrder('s1', workouts, onOutdated));

    await act(async () => result.current.moveAndSave(0, 2));

    expect(onOutdated).not.toHaveBeenCalled();
  });

  it('depois de uma exclusão, grava só as fichas que existem', async () => {
    reorderMock.mockResolvedValue([]);
    const { result, rerender } = renderHook(
      ({ list }: { list: readonly Workout[] }) => useWorkoutOrder('s1', list, vi.fn()),
      { initialProps: { list: workouts } },
    );

    await act(async () => result.current.moveAndSave(0, 2));
    rerender({ list: workouts.filter((item) => item.id !== 'a') });
    expect(ids(result.current.ordered)).toEqual(['b', 'c']);

    await act(async () => result.current.moveAndSave(1, 0));
    expect(reorderMock).toHaveBeenLastCalledWith('s1', ['c', 'b']);
  });

  it('se a gravação falha, avisa e volta à última ordem gravada', async () => {
    reorderMock.mockRejectedValue(new Error('falhou'));
    const { result } = renderHook(() => useWorkoutOrder('s1', workouts, vi.fn()));

    await act(async () => result.current.moveAndSave(0, 2));

    expect(toastErrorMock).toHaveBeenCalledTimes(1);
    expect(ids(result.current.ordered)).toEqual(['a', 'b', 'c']);
  });
});
