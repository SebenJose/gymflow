'use client';

import { Building2, CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ErrorState } from '@/components/ui/error-state';
import type { UseInstructorUnitsResult } from '../hooks/use-instructor-units';
import { InstructorUnitsList } from './instructor-units-list';

type InstructorUnitsDialogProps = {
  control: UseInstructorUnitsResult;
};

// Só instrutor com unidade pode dar aula nela: a gestão de aulas lista os instrutores por unidade.
export function InstructorUnitsDialog({ control }: InstructorUnitsDialogProps): ReactElement {
  const { instructor, loadError, isSaving, saveError } = control;
  const canSave = control.units !== undefined && loadError === undefined;

  return (
    <Dialog
      open={control.isOpen}
      onClose={control.close}
      title={`Unidades de ${instructor?.name ?? 'instrutor'}`}
      icon={Building2}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={isSaving}
            onClick={control.close}
          >
            Cancelar
          </Button>
          <Button
            className="flex-1"
            disabled={!canSave}
            isLoading={isSaving}
            onClick={control.save}
          >
            Salvar unidades
          </Button>
        </>
      }
    >
      <p>Marque as unidades em que o instrutor dá aula.</p>
      {loadError === undefined ? (
        <InstructorUnitsList
          units={control.units}
          selectedIds={control.selectedIds}
          isDisabled={isSaving}
          onToggle={control.toggle}
        />
      ) : (
        <ErrorState message={loadError} onRetry={control.retry} />
      )}
      {saveError ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {saveError}
        </p>
      ) : null}
    </Dialog>
  );
}
