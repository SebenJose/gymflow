import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Unit } from '../schemas/unit-schema';
import { useInstructorUnits } from './use-instructor-units';

const { listAllUnitsMock, listInstructorUnitsMock, setInstructorUnitsMock } = vi.hoisted(() => ({
  listAllUnitsMock: vi.fn(),
  listInstructorUnitsMock: vi.fn(),
  setInstructorUnitsMock: vi.fn(),
}));

vi.mock('../services/units-service', () => ({
  listAllUnits: listAllUnitsMock,
  listInstructorUnits: listInstructorUnitsMock,
  setInstructorUnits: setInstructorUnitsMock,
}));
vi.mock('@/stores/toast-store', () => ({ toast: { success: vi.fn() } }));

const centro: Unit = {
  id: 'centro',
  name: 'Centro',
  address: null,
  isActive: true,
  isDefault: false,
};
const rafael = { id: 'rafael', name: 'Rafael Souza' };
const carla = { id: 'carla', name: 'Carla Mendes' };

describe('useInstructorUnits', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listAllUnitsMock.mockResolvedValue([centro]);
    listInstructorUnitsMock.mockResolvedValue([]);
  });

  it('não troca de instrutor enquanto o salvamento do anterior está em andamento', async () => {
    let finishSave: (units: Unit[]) => void = () => undefined;
    setInstructorUnitsMock.mockReturnValue(
      new Promise<Unit[]>((resolve) => {
        finishSave = resolve;
      }),
    );
    const { result } = renderHook(() => useInstructorUnits());

    act(() => result.current.open(rafael));
    await waitFor(() => expect(result.current.units).toEqual([centro]));
    act(() => result.current.toggle('centro'));

    let saving: Promise<void> = Promise.resolve();
    act(() => {
      saving = result.current.save();
    });
    act(() => result.current.open(carla));

    expect(result.current.instructor).toEqual(rafael);
    await act(async () => {
      finishSave([centro]);
      await saving;
    });
    expect(setInstructorUnitsMock).toHaveBeenCalledExactlyOnceWith('rafael', ['centro']);
    expect(result.current.isOpen).toBe(false);
  });
});
