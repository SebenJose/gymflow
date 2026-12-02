'use client';

import { CircleAlert, UserRound } from 'lucide-react';
import { useId, type ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Submission } from '@/lib/submission';
import type { ProfileFormValues } from '../schemas/profile-form-schema';
import { ChangePasswordFields } from './change-password-fields';
import { EditProfileFields } from './edit-profile-fields';

type EditProfileDialogProps = {
  isOpen: boolean;
  email: string;
  form: UseFormReturn<ProfileFormValues>;
  submission: Submission;
  onClose: () => void;
};

// O botão de envio fica no rodapé, fora do <form>: aponta para o form pelo atributo `form`.
export function EditProfileDialog({
  isOpen,
  email,
  form,
  submission,
  onClose,
}: EditProfileDialogProps): ReactElement {
  const formId = useId();

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Editar perfil"
      icon={UserRound}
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
            Salvar alterações
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={submission.submit} className="flex flex-col gap-5">
        <EditProfileFields form={form} email={email} isDisabled={submission.isPending} />
        <ChangePasswordFields form={form} isDisabled={submission.isPending} />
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
