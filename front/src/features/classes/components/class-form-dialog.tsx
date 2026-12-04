'use client';

import { CalendarDays, CircleAlert, Info } from 'lucide-react';
import { useId, type ReactElement, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { UseClassFormResult } from '../hooks/use-class-form';
import type { Instructor } from '../schemas/instructor-schema';
import type { UnitOption } from '../schemas/unit-schema';
import { ClassFormFields } from './class-form-fields';

export type ClassFormOptions = {
  instructors: readonly Instructor[];
  // Definido quando a lista de instrutores da unidade falhou.
  onRetryInstructors: (() => void) | undefined;
  emptyInstructorLabel: string;
  // O "Salvar" espera a lista de instrutores da unidade escolhida.
  isCheckingInstructor: boolean;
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
      title={form.isReadOnly ? 'Aula' : form.isEditing ? 'Editar aula' : 'Nova aula'}
      icon={CalendarDays}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={form.isSaving}
            onClick={form.close}
          >
            {form.isReadOnly ? 'Fechar' : 'Cancelar'}
          </Button>
          {form.isReadOnly ? null : (
            <Button
              type="submit"
              form={formId}
              className="flex-1"
              isLoading={form.isSaving}
              disabled={options.isCheckingInstructor}
            >
              Salvar aula
            </Button>
          )}
        </>
      }
    >
      <form id={formId} noValidate onSubmit={form.submit} className="flex flex-col gap-5">
        {actions}
        {form.isReadOnly ? (
          <p className="flex items-center gap-1.5 text-[13px] text-muted">
            <Info aria-hidden="true" className="size-3.5 shrink-0" />
            Esta aula já começou: dá para ver os inscritos ou excluí-la, mas não editar.
          </p>
        ) : null}
        <ClassFormFields
          form={form.form}
          instructors={options.instructors}
          onRetryInstructors={options.onRetryInstructors}
          emptyInstructorLabel={options.emptyInstructorLabel}
          units={options.units}
          isDisabled={form.isSaving || form.isReadOnly}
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
