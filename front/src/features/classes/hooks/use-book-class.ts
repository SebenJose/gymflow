import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';
import type { GymClass } from '../schemas/class-schema';
import { bookClass, cancelBooking } from '../services/classes-service';

const BOOK_SUCCESS_TITLE = 'Reserva confirmada';
const BOOK_ERROR_TITLE = 'Não foi possível reservar';
const CANCEL_SUCCESS_TITLE = 'Reserva cancelada';
const CANCEL_ERROR_TITLE = 'Não foi possível cancelar';
const UNEXPECTED_ERROR_MESSAGE = 'Tente novamente em instantes.';

type ClassAction = {
  run: () => Promise<unknown>;
  booked: boolean;
  successTitle: string;
  errorTitle: string;
};

export type BookingActions = {
  isPending: (classId: string) => boolean;
  reserve: (classId: string) => Promise<void>;
  requestCancel: (gymClass: GymClass) => void;
};

export type UseBookClassResult = BookingActions & {
  // Fica guardada depois de fechar, para o nome não sumir do diálogo durante a animação de saída.
  cancelTarget: GymClass | undefined;
  isCancelDialogOpen: boolean;
  dismissCancel: () => void;
  confirmCancel: () => Promise<void>;
};

// onBookingChanged recebe a mudança já confirmada pelo servidor: o card mostra o novo estado
// antes de a agenda ser recarregada.
export function useBookClass(
  onBookingChanged: (classId: string, booked: boolean) => void,
): UseBookClassResult {
  const [pendingIds, setPendingIds] = useState<readonly string[]>([]);
  const [cancelTarget, setCancelTarget] = useState<GymClass | undefined>(undefined);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  // Trava síncrona: dois cliques antes do render não podem disparar duas requisições.
  const inFlight = useRef(new Set<string>());

  const runAction = async (classId: string, action: ClassAction): Promise<boolean> => {
    inFlight.current.add(classId);
    setPendingIds((ids) => [...ids, classId]);
    try {
      await action.run();
      onBookingChanged(classId, action.booked);
      toast.success(action.successTitle);
      return true;
    } catch (cause: unknown) {
      toast.error(action.errorTitle, toErrorMessage(cause, UNEXPECTED_ERROR_MESSAGE));
      return false;
    } finally {
      inFlight.current.delete(classId);
      setPendingIds((ids) => ids.filter((id) => id !== classId));
    }
  };

  const reserve = async (classId: string): Promise<void> => {
    if (inFlight.current.has(classId)) return;
    await runAction(classId, {
      run: () => bookClass(classId),
      booked: true,
      successTitle: BOOK_SUCCESS_TITLE,
      errorTitle: BOOK_ERROR_TITLE,
    });
  };

  const requestCancel = (gymClass: GymClass): void => {
    setCancelTarget(gymClass);
    setIsCancelDialogOpen(true);
  };

  // Durante o envio o diálogo não fecha pelo "Manter" nem pelo X.
  const dismissCancel = (): void => {
    if (cancelTarget !== undefined && inFlight.current.has(cancelTarget.id)) return;
    setIsCancelDialogOpen(false);
  };

  // Fecha só depois do envio com sucesso; em erro continua aberto (o erro vai no toast).
  const confirmCancel = async (): Promise<void> => {
    if (cancelTarget === undefined || inFlight.current.has(cancelTarget.id)) return;
    const classId = cancelTarget.id;
    const succeeded = await runAction(classId, {
      run: () => cancelBooking(classId),
      booked: false,
      successTitle: CANCEL_SUCCESS_TITLE,
      errorTitle: CANCEL_ERROR_TITLE,
    });
    if (succeeded) setIsCancelDialogOpen(false);
  };

  return {
    reserve,
    requestCancel,
    isPending: (classId) => pendingIds.includes(classId),
    cancelTarget,
    isCancelDialogOpen,
    dismissCancel,
    confirmCancel,
  };
}
