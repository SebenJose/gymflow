import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { ReservationStatus } from '../lib/schedule';

const ACTION_WIDTH_CLASSES = 'w-full md:w-[140px] md:shrink-0';

type ClassCardActionProps = {
  status: ReservationStatus;
  isPending: boolean;
  onReserve: () => Promise<void>;
  onCancel: () => Promise<void>;
};

// Aula passada não tem ação. Só o botão do card clicado entra em carregamento.
export function ClassCardAction({
  status,
  isPending,
  onReserve,
  onCancel,
}: ClassCardActionProps): ReactElement | null {
  if (status === 'past') return null;

  if (status === 'full') {
    return (
      <Button variant="secondary" disabled className={ACTION_WIDTH_CLASSES}>
        Lotada
      </Button>
    );
  }

  if (status === 'booked') {
    return (
      <Button
        variant="danger"
        isLoading={isPending}
        onClick={onCancel}
        className={ACTION_WIDTH_CLASSES}
      >
        Cancelar
      </Button>
    );
  }

  return (
    <Button isLoading={isPending} onClick={onReserve} className={ACTION_WIDTH_CLASSES}>
      Reservar
    </Button>
  );
}
