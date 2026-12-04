'use client';

import { Plus } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import type { GymClass } from '../schemas/class-schema';
import { useClassesStaff } from '../hooks/use-classes-staff';
import { NO_INSTRUCTOR_TEXT } from '../lib/class-place';
import { unitOptionsFor } from '../utils/class-form-values';
import { ClassEditActions } from './class-edit-actions';
import { ClassFormDialog } from './class-form-dialog';
import { DeleteClassDialog } from './delete-class-dialog';
import { RosterDialog } from './roster-dialog';
import { StaffClassesContent } from './staff-classes-content';
import { StaffWeekToolbar } from './staff-week-toolbar';

const CREATOR_INSTRUCTOR_TEXT = 'Você';

// Container da gestão de aulas da equipe: liga os hooks aos componentes.
export function StaffClassesScreen(): ReactElement {
  const staff = useClassesStaff();
  const { week, form, deletion, rosterTarget } = staff;
  const editing = form.editingClass;

  // Inscritos e exclusão abrem o próprio diálogo: o de edição fecha antes, sem empilhar.
  const leaveEditFor =
    (action: (gymClass: GymClass) => void) =>
    (gymClass: GymClass): void => {
      form.close();
      action(gymClass);
    };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl">
            Aulas coletivas
          </h1>
          <p className="text-[15px] text-muted">Grade semanal e limite de vagas de cada turma.</p>
        </div>
        <Button
          onClick={staff.openCreate}
          className="shrink-0 self-start whitespace-nowrap sm:self-auto"
        >
          <Plus aria-hidden="true" className="size-4" />
          Nova aula
        </Button>
      </header>

      <StaffWeekToolbar
        week={{
          label: week.weekLabel,
          onPrevious: week.goToPreviousWeek,
          onNext: week.goToNextWeek,
        }}
        unitFilter={{ units: staff.units, value: week.unitId, onChange: week.changeUnit }}
      />
      {staff.reloadUnits === undefined ? null : (
        <Card>
          <ErrorState message="Não foi possível carregar as unidades" onRetry={staff.reloadUnits} />
        </Card>
      )}
      <StaffClassesContent staff={staff} />

      <ClassFormDialog
        form={form}
        options={{
          instructors: staff.instructors,
          onRetryInstructors: staff.retryInstructors,
          isCheckingInstructor: staff.isCheckingInstructor,
          // Sem escolher outro, a aula nova do instrutor fica com ele mesmo (regra da API).
          emptyInstructorLabel:
            staff.isInstructor && editing === undefined
              ? CREATOR_INSTRUCTOR_TEXT
              : NO_INSTRUCTOR_TEXT,
          units: unitOptionsFor(staff.units, editing?.unit),
        }}
        actions={
          editing === undefined ? undefined : (
            <ClassEditActions
              gymClass={editing}
              onRoster={leaveEditFor(staff.openRoster)}
              onDelete={leaveEditFor(deletion.request)}
              isDisabled={form.isSaving}
            />
          )
        }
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
