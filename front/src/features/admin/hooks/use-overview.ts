'use client';

import { useState } from 'react';
import { getAcademyToday } from '@/lib/academy-time';
import { CSV_MIME_TYPE } from '@/lib/csv';
import { downloadTextFile } from '@/lib/download';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Overview, UnitOption } from '../schemas/overview-schema';
import { getOverview, listUnitOptions } from '../services/overview-service';
import { toUpcomingInvoicesCsv } from '../utils/overview-view';

export type UseOverviewResult = {
  overview: UseAsyncResult<Overview>;
  // Só as ativas; vazia enquanto carrega ou se falhar (o seletor fica em "Todas as unidades").
  units: UnitOption[];
  // undefined: todas as unidades.
  unitId: string | undefined;
  changeUnit: (unitId: string | undefined) => void;
  exportInvoices: () => void;
};

export function useOverview(): UseOverviewResult {
  const [unitId, setUnitId] = useState<string | undefined>(undefined);
  const overview = useAsync(() => getOverview(unitId));
  const units = useAsync(listUnitOptions);

  return {
    overview,
    units: (units.data ?? []).filter((unit) => unit.isActive),
    unitId,
    changeUnit: (next) => {
      setUnitId(next);
      // No mesmo handler do estado: a troca de unidade e a nova carga saem no mesmo render.
      overview.reload();
    },
    exportInvoices: () => {
      if (overview.data === undefined) return;
      downloadTextFile(
        `mensalidades-a-receber-${getAcademyToday()}.csv`,
        toUpcomingInvoicesCsv(overview.data.upcomingInvoices),
        CSV_MIME_TYPE,
      );
    },
  };
}
