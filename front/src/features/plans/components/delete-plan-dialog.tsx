'use client';

import { CircleAlert, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Submission } from '@/lib/submission';

type DeletePlanDialogProps = {
  isOpen: boolean;
  planName: string;
  submission: Submission;
  onCancel: () => void;
};

export function DeletePlanDialog({
  isOpen,
  planName,
  submission,
  onCancel,
}: DeletePlanDialogProps): ReactElement {
  return (
    <Dialog
      open={isOpen}
      onClose={onCancel}
      title="Excluir plano?"
      icon={Trash2}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submission.isPending}
            onClick={onCancel}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            isLoading={submission.isPending}
            onClick={submission.submit}
          >
            Excluir plano
          </Button>
        </>
      }
    >
      <p>
        O plano <span className="font-semibold text-foreground">{planName}</span> será removido.
        Planos com matrículas não podem ser excluídos; nesse caso, desative-o.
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
