'use client';

import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import type { Unit } from '../schemas/unit-schema';
import { listAllUnits } from '../services/units-service';
import { useUnitDeletion, type UseUnitDeletionResult } from './use-unit-deletion';
import { useUnitForm, type UseUnitFormResult } from './use-unit-form';

export type UseUnitsAdminResult = {
  units: Unit[] | undefined;
  error: ApiError | undefined;
  reload: () => void;
  form: UseUnitFormResult;
  deletion: UseUnitDeletionResult;
};

// Compõe lista, formulário e exclusão da gestão de unidades.
export function useUnitsAdmin(onDeleted: () => void): UseUnitsAdminResult {
  const list = useAsync(listAllUnits);
  const form = useUnitForm(list.reload);

  const handleDeleted = (unitId: string): void => {
    // O painel não fica aberto editando uma unidade que não existe mais.
    if (form.editingUnit?.id === unitId) form.close();
    list.reload();
    onDeleted();
  };
  const deletion = useUnitDeletion(handleDeleted);

  return { units: list.data, error: list.error, reload: list.reload, form, deletion };
}
