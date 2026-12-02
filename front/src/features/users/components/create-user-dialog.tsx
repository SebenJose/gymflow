'use client';

import { CircleAlert, UserPlus } from 'lucide-react';
import { useId, type ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Submission } from '@/lib/submission';
import type { CreateUserInput } from '../schemas/create-user-schema';
import { CreateUserFields } from './create-user-fields';

type CreateUserDialogProps = {
  isOpen: boolean;
  form: UseFormReturn<CreateUserInput>;
  submission: Submission;
  onClose: () => void;
};

// O botão de envio fica no rodapé, fora do <form>: aponta para o form pelo atributo `form`.
export function CreateUserDialog({
  isOpen,
  form,
  submission,
  onClose,
}: CreateUserDialogProps): ReactElement {
  const formId = useId();

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Novo usuário"
      icon={UserPlus}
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
            Criar usuário
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={submission.submit} className="flex flex-col gap-5">
        <CreateUserFields form={form} isDisabled={submission.isPending} />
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
