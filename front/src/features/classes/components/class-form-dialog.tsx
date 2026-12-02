'use client';

import { CalendarDays, CircleAlert } from 'lucide-react';
import { useId, type ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Submission } from '@/lib/submission';
import type { ClassFormValues } from '../schemas/class-form-schema';
import type { Instructor } from '../schemas/instructor-schema';
import { ClassFormFields } from './class-form-fields';

type ClassFormDialogProps = {
  isOpen: boolean;
  isEditing: boolean;
  form: UseFormReturn<ClassFormValues>;
  instructors: readonly Instructor[];
  submission: Submission;
  onClose: () => void;
};

// O botão de envio fica no rodapé, fora do <form>: aponta para o form pelo atributo `form`.
export function ClassFormDialog({
  isOpen,
  isEditing,
  form,
  instructors,
  submission,
  onClose,
}: ClassFormDialogProps): ReactElement {
  const formId = useId();

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar aula' : 'Nova aula'}
      icon={CalendarDays}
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
            Salvar aula
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={submission.submit} className="flex flex-col gap-5">
        <ClassFormFields form={form} instructors={instructors} isDisabled={submission.isPending} />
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
