import { useId, type ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ReservationStatus } from '../lib/schedule';
import { CancelDeadlineHint } from './cancel-deadline-hint';
import { ReserveHint } from './reserve-hint';

const ACTION_WIDTH_CLASSES = 'max-w-40 shrink-0 md:w-[140px] md:max-w-none';

// Estado e ações de reserva de um card. Agrupado para o card e a lista não passarem props soltas.
export type ClassCardBooking = {
  status: ReservationStatus;
  isPending: boolean;
  canReserve: boolean;
  canCancel: boolean;
  onReserve: () => Promise<void>;
  onCancel: () => void;
};

type ClassCardActionProps = {
  gymClassName: string;
  booking: ClassCardBooking;
};

// O botão é sempre o primeiro filho, na mesma posição: ao trocar Reservar por Cancelar o
// React reaproveita o nó e o foco volta ao botão depois que o diálogo fecha.
function renderActionButton(
  gymClassName: string,
  booking: ClassCardBooking,
  hintId: string,
): ReactElement {
  const { status, isPending, canReserve, canCancel, onReserve, onCancel } = booking;

  // No celular (7m) a aula lotada mostra o selo no lugar do botão.
  if (status === 'full') {
    return (
      <>
        <span className="self-end md:hidden">
          <Badge tone="danger" dot>
            Lotada
          </Badge>
        </span>
        <Button variant="secondary" disabled className="hidden w-full md:inline-flex">
          Lotada
        </Button>
      </>
    );
  }
  if (status === 'booked') {
    return (
      <Button
        variant="danger"
        isLoading={isPending}
        disabled={!canCancel}
        aria-describedby={canCancel ? undefined : hintId}
        onClick={onCancel}
        aria-label={`Cancelar reserva de ${gymClassName}`}
        className="w-full"
      >
        Cancelar
      </Button>
    );
  }
  return (
    <Button
      isLoading={isPending}
      disabled={!canReserve}
      aria-describedby={canReserve ? undefined : hintId}
      onClick={onReserve}
      aria-label={`Reservar ${gymClassName}`}
      className="w-full"
    >
      Reservar
    </Button>
  );
}

// Aula passada não tem ação. Perto do início a reserva fica travada. Só o botão do card clicado entra em carregamento.
export function ClassCardAction({
  gymClassName,
  booking,
}: ClassCardActionProps): ReactElement | null {
  const hintId = useId();
  if (booking.status === 'past') return null;

  const showReserveHint = booking.status === 'open' && !booking.canReserve;
  const showCancelHint = booking.status === 'booked' && !booking.canCancel;
  return (
    <div className={`flex flex-col gap-2 ${ACTION_WIDTH_CLASSES}`}>
      {renderActionButton(gymClassName, booking, hintId)}
      {showReserveHint ? <ReserveHint id={hintId} /> : null}
      {showCancelHint ? <CancelDeadlineHint id={hintId} /> : null}
    </div>
  );
}
