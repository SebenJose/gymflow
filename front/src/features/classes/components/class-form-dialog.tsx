'use client';

import { CalendarDays, CircleAlert } from 'lucide-react';
import { useId, type ReactElement, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { UseClassFormResult } from '../hooks/use-class-form';
import type { Instructor } from '../schemas/instructor-schema';
import type { UnitOption } from '../schemas/unit-schema';
import { ClassFormFields } from './class-form-fields';

export type ClassFormOptions = {
  instructors: readonly Instructor[];
  units: readonly UnitOption[];
};

type ClassFormDialogProps = {
  form: UseClassFormResult;
  options: ClassFormOptions;
  // Ações sobre a aula em edição (inscritos, excluir), acima dos campos.
  actions?: ReactNode;
};

// O botão de envio fica no rodapé, fora do <form>: aponta para o form pelo atributo `form`.
export function ClassFormDialog({ form, options, actions }: ClassFormDialogProps): ReactElement {
  const formId = useId();

  return (
    <Dialog
      open={form.isOpen}
      onClose={form.close}
      title={form.isEditing ? 'Editar aula' : 'Nova aula'}
      icon={CalendarDays}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={form.isSaving}
            onClick={form.close}
          >
            Cancelar
          </Button>
          <Button type="submit" form={formId} className="flex-1" isLoading={form.isSaving}>
            Salvar aula
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={form.submit} className="flex flex-col gap-5">
        {actions}
        <ClassFormFields
          form={form.form}
          instructors={options.instructors}
          units={options.units}
          isDisabled={form.isSaving}
        />
        {form.saveError ? (
          <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
            <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
            {form.saveError}
          </p>
        ) : null}
      </form>
    </Dialog>
  );
}
