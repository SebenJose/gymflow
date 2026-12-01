import { Ban, CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

type CancelSubscriptionDialogProps = {
  open: boolean;
  studentName: string;
  isSubmitting: boolean;
  errorMessage: string | undefined;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

// Durante o envio o diálogo não fecha: fechar faria o usuário perder o resultado da ação.
export function CancelSubscriptionDialog({
  open,
  studentName,
  isSubmitting,
  errorMessage,
  onClose,
  onConfirm,
}: CancelSubscriptionDialogProps): ReactElement {
  const handleClose = (): void => {
    if (!isSubmitting) onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      icon={Ban}
      title="Cancelar matrícula?"
      footer={
        <>
          <Button variant="secondary" className="flex-1" disabled={isSubmitting} onClick={onClose}>
            Voltar
          </Button>
          <Button variant="danger" className="flex-1" isLoading={isSubmitting} onClick={onConfirm}>
            Cancelar matrícula
          </Button>
        </>
      }
    >
      <p>
        {`A matrícula de ${studentName} será cancelada e as mensalidades pendentes também. Uma matrícula cancelada não pode ser reativada.`}
      </p>
      {errorMessage ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {errorMessage}
        </p>
      ) : null}
    </Dialog>
  );
}
