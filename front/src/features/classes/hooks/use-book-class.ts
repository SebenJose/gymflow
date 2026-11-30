import { useRef, useState } from 'react';
import { ApiError } from '@/lib/api-error';
import { toast } from '@/stores/toast-store';
import { bookClass, cancelBooking } from '../services/classes-service';

const BOOK_SUCCESS_TITLE = 'Reserva confirmada';
const BOOK_ERROR_TITLE = 'Não foi possível reservar';
const CANCEL_SUCCESS_TITLE = 'Reserva cancelada';
const CANCEL_ERROR_TITLE = 'Não foi possível cancelar';
const UNEXPECTED_ERROR_MESSAGE = 'Tente novamente em instantes.';

type ClassAction = {
  run: () => Promise<unknown>;
  successTitle: string;
  errorTitle: string;
};

export type UseBookClassResult = {
  reserve: (classId: string) => Promise<void>;
  cancel: (classId: string) => Promise<void>;
  isPending: (classId: string) => boolean;
};

function describeError(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : UNEXPECTED_ERROR_MESSAGE;
}

// onSettled recarrega a agenda depois de cada ação, para as vagas refletirem o servidor
// (inclusive após um 409 de aula lotada no meio da escolha).
export function useBookClass(onSettled: () => void): UseBookClassResult {
  const [pendingIds, setPendingIds] = useState<readonly string[]>([]);
  // Trava síncrona: dois cliques antes do render não podem disparar duas requisições.
  const inFlight = useRef(new Set<string>());

  const runAction = async (classId: string, action: ClassAction): Promise<void> => {
    if (inFlight.current.has(classId)) return;
    inFlight.current.add(classId);
    setPendingIds((ids) => [...ids, classId]);
    try {
      await action.run();
      toast.success(action.successTitle);
    } catch (cause: unknown) {
      toast.error(action.errorTitle, describeError(cause));
    } finally {
      inFlight.current.delete(classId);
      setPendingIds((ids) => ids.filter((id) => id !== classId));
      onSettled();
    }
  };

  return {
    reserve: (classId) =>
      runAction(classId, {
        run: () => bookClass(classId),
        successTitle: BOOK_SUCCESS_TITLE,
        errorTitle: BOOK_ERROR_TITLE,
      }),
    cancel: (classId) =>
      runAction(classId, {
        run: () => cancelBooking(classId),
        successTitle: CANCEL_SUCCESS_TITLE,
        errorTitle: CANCEL_ERROR_TITLE,
      }),
    isPending: (classId) => pendingIds.includes(classId),
  };
}
