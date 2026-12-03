import { Ban, CircleAlert, Pause, type LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Submission } from '@/lib/submission';
import type { ConfirmedStatus, StatusConfirmationTarget } from '../hooks/use-status-confirmation';

type StatusCopy = {
  icon: LucideIcon;
  title: string;
  confirmLabel: string;
  variant: 'primary' | 'danger';
  describe: (studentName: string) => string;
};

const COPY: Record<ConfirmedStatus, StatusCopy> = {
  suspended: {
    icon: Pause,
    title: 'Suspender matrícula?',
    confirmLabel: 'Suspender matrícula',
    variant: 'primary',
    describe: (name) =>
      `A matrícula de ${name} fica suspensa: o aluno não consegue reservar aulas até ela ser reativada.`,
  },
  cancelled: {
    icon: Ban,
    title: 'Cancelar matrícula?',
    confirmLabel: 'Cancelar matrícula',
    variant: 'danger',
    describe: (name) =>
      `A matrícula de ${name} será cancelada e as mensalidades pendentes também. Uma matrícula cancelada não pode ser reativada.`,
  },
};

type StatusConfirmationDialogProps = {
  target: StatusConfirmationTarget | undefined;
  submission: Submission;
  onClose: () => void;
};

// Durante o envio o diálogo não fecha: fechar faria o usuário perder o resultado da ação.
export function StatusConfirmationDialog({
  target,
  submission,
  onClose,
}: StatusConfirmationDialogProps): ReactElement {
  // Sem alvo o diálogo está fechado; o texto do cancelamento só preenche a estrutura.
  const copy = COPY[target?.status ?? 'cancelled'];
  const handleClose = (): void => {
    if (!submission.isPending) onClose();
  };

  return (
    <Dialog
      open={target !== undefined}
      onClose={handleClose}
      icon={copy.icon}
      title={copy.title}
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
            variant={copy.variant}
            className="flex-1"
            isLoading={submission.isPending}
            onClick={submission.submit}
          >
            {copy.confirmLabel}
          </Button>
        </>
      }
    >
      <p>{copy.describe(target?.subscription.student.name ?? '')}</p>
      {submission.error ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {submission.error}
        </p>
      ) : null}
    </Dialog>
  );
}
