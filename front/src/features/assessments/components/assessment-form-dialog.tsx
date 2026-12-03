'use client';

import { CircleAlert, ClipboardList } from 'lucide-react';
import { useId, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { UseAssessmentFormResult } from '../hooks/use-assessment-form';
import { AssessmentFormFields } from './assessment-form-fields';

type AssessmentFormDialogProps = {
  creation: UseAssessmentFormResult;
};

// O botão de envio fica no rodapé, fora do <form>: aponta para o form pelo atributo `form`.
export function AssessmentFormDialog({ creation }: AssessmentFormDialogProps): ReactElement {
  const formId = useId();
  const { submission } = creation;

  return (
    <Dialog
      open={creation.isOpen}
      onClose={creation.close}
      title="Nova avaliação"
      icon={ClipboardList}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submission.isPending}
            onClick={creation.close}
          >
            Cancelar
          </Button>
          <Button type="submit" form={formId} className="flex-1" isLoading={submission.isPending}>
            Salvar avaliação
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={submission.submit} className="flex flex-col gap-5">
        <AssessmentFormFields form={creation.form} isDisabled={submission.isPending} />
        {submission.error ? (
          <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
            <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
            {submission.error}
          </p>
        ) : null}
      </form>
    </Dialog>
  );
}
