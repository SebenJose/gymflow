'use client';

import { CircleAlert, CreditCard } from 'lucide-react';
import { useId, type ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Submission } from '@/lib/submission';
import type { PlanFormValues } from '../schemas/plan-form-schema';
import { PlanFormFields } from './plan-form-fields';

type PlanFormDialogProps = {
  isOpen: boolean;
  isEditing: boolean;
  form: UseFormReturn<PlanFormValues>;
  submission: Submission;
  onClose: () => void;
};

// O botão de envio fica no rodapé, fora do <form>: aponta para o form pelo atributo `form`.
export function PlanFormDialog({
  isOpen,
  isEditing,
  form,
  submission,
  onClose,
}: PlanFormDialogProps): ReactElement {
  const formId = useId();

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar plano' : 'Novo plano'}
      icon={CreditCard}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submission.isPending}
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button type="submit" form={formId} className="flex-1" isLoading={submission.isPending}>
            Salvar plano
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={submission.submit} className="flex flex-col gap-5">
        <PlanFormFields form={form} isDisabled={submission.isPending} />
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
