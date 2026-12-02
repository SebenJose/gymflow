'use client';

import { Plus } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { useClassesStaff } from '../hooks/use-classes-staff';
import { instructorOptionsFor } from '../utils/class-form-values';
import { ClassFormDialog } from './class-form-dialog';
import { DeleteClassDialog } from './delete-class-dialog';
import { RosterDialog } from './roster-dialog';
import { StaffClassesContent } from './staff-classes-content';

// Container da gestão de aulas da equipe: liga os hooks aos componentes.
export function StaffClassesScreen(): ReactElement {
  const staff = useClassesStaff();
  const { form, deletion, rosterTarget } = staff;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl">
            Aulas coletivas
          </h1>
          <p className="text-[15px] text-muted">
            Aulas dos próximos 30 dias, com vagas e inscritos.
          </p>
        </div>
        <Button
          onClick={form.openCreate}
          className="shrink-0 self-start whitespace-nowrap sm:self-auto"
        >
          <Plus aria-hidden="true" className="size-4" />
          Nova aula
        </Button>
      </header>

      <StaffClassesContent staff={staff} />

      <ClassFormDialog
        isOpen={form.isOpen}
        isEditing={form.isEditing}
        form={form.form}
        instructors={instructorOptionsFor(staff.instructors, form.editingClass?.instructor ?? null)}
        submission={{ isPending: form.isSaving, error: form.saveError, submit: form.submit }}
        onClose={form.close}
      />
      <DeleteClassDialog
        isOpen={deletion.isDialogOpen}
        gymClassName={deletion.target?.name ?? ''}
        submission={{
          isPending: deletion.isDeleting,
          error: deletion.deleteError,
          submit: deletion.confirm,
        }}
        onCancel={deletion.cancel}
      />
      {rosterTarget ? <RosterDialog gymClass={rosterTarget} onClose={staff.closeRoster} /> : null}
    </div>
  );
}
