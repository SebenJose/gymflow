'use client';

import { useState } from 'react';
import { getAcademyToday } from '@/lib/academy-time';
import { CSV_MIME_TYPE } from '@/lib/csv';
import { downloadTextFile } from '@/lib/download';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import type { SubscriptionQuery } from '../schemas/subscription-schema';
import { listSubscriptions } from '../services/subscriptions-admin-service';
import { toSubscriptionsCsv } from '../utils/subscriptions-csv';

const EXPORT_ERROR_TITLE = 'Não foi possível exportar';
const EXPORT_FALLBACK_MESSAGE = 'Tente exportar de novo em instantes.';

export type UseSubscriptionsExportResult = {
  isExporting: boolean;
  exportCsv: () => Promise<void>;
};

// Exporta todas as matrículas do filtro atual (não só a página), com as colunas da tabela.
export function useSubscriptionsExport(query: SubscriptionQuery): UseSubscriptionsExportResult {
  const [isExporting, setIsExporting] = useState(false);

  const exportCsv = async (): Promise<void> => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const today = getAcademyToday();
      const subscriptions = await listSubscriptions(query);
      downloadTextFile(
        `matriculas-${today}.csv`,
        toSubscriptionsCsv(subscriptions, today),
        CSV_MIME_TYPE,
      );
    } catch (cause: unknown) {
      toast.error(EXPORT_ERROR_TITLE, toErrorMessage(cause, EXPORT_FALLBACK_MESSAGE));
    } finally {
      setIsExporting(false);
    }
  };

  return { isExporting, exportCsv };
}
