'use client';

import { CalendarX } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { formatTime } from '@/lib/format';
import type { GymClass } from '../schemas/class-schema';

type CancelBookingDialogProps = {
  isOpen: boolean;
  gymClass: GymClass;
  isSubmitting: boolean;
  onKeep: () => void;
  onConfirm: () => Promise<void>;
};

export function CancelBookingDialog({
  isOpen,
  gymClass,
  isSubmitting,
  onKeep,
  onConfirm,
}: CancelBookingDialogProps): ReactElement {
  return (
    <Dialog
      open={isOpen}
      onClose={onKeep}
      title={`Cancelar a reserva de ${gymClass.name} às ${formatTime(gymClass.startsAt)}?`}
      icon={CalendarX}
      footer={
        <>
          <Button variant="secondary" className="flex-1" disabled={isSubmitting} onClick={onKeep}>
            Manter reserva
          </Button>
          <Button variant="danger" className="flex-1" isLoading={isSubmitting} onClick={onConfirm}>
            Cancelar reserva
          </Button>
        </>
      }
    >
      <p>A vaga volta a ficar disponível para outros alunos.</p>
    </Dialog>
  );
}
