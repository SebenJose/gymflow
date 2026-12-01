import { Ban, CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Submission } from '@/lib/submission';

type CancelSubscriptionDialogProps = {
  open: boolean;
  studentName: string;
  submission: Submission;
  onClose: () => void;
};

// Durante o envio o diálogo não fecha: fechar faria o usuário perder o resultado da ação.
export function CancelSubscriptionDialog({
  open,
  studentName,
  submission,
  onClose,
}: CancelSubscriptionDialogProps): ReactElement {
  const handleClose = (): void => {
    if (!submission.isPending) onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      icon={Ban}
      title="Cancelar matrícula?"
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submission.isPending}
            onClick={onClose}
          >
            Voltar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            isLoading={submission.isPending}
            onClick={submission.submit}
          >
            Cancelar matrícula
          </Button>
        </>
      }
    >
      <p>
        {`A matrícula de ${studentName} será cancelada e as mensalidades pendentes também. Uma matrícula cancelada não pode ser reativada.`}
      </p>
      {submission.error ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {submission.error}
        </p>
      ) : null}
    </Dialog>
  );
}
