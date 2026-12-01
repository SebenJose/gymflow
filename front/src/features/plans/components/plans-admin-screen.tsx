'use client';

import { Plus } from 'lucide-react';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { usePlansAdmin } from '../hooks/use-plans-admin';
import { DeletePlanDialog } from './delete-plan-dialog';
import { PlanFormDialog } from './plan-form-dialog';
import { PlansAdminContent } from './plans-admin-content';

// Container da gestão de planos: liga os hooks aos componentes e cuida do foco.
export function PlansAdminScreen(): ReactElement {
  // Id do último plano excluído: o botão da linha some, então o foco vai para "Novo plano".
  const [lastDeletedId, setLastDeletedId] = useState<string | undefined>(undefined);
  const createButtonRef = useRef<HTMLButtonElement>(null);
  const admin = usePlansAdmin((planId) => setLastDeletedId(planId));

  useEffect(() => {
    if (lastDeletedId !== undefined) createButtonRef.current?.focus();
  }, [lastDeletedId]);

  const { form, deletion } = admin;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl">
            Planos
          </h1>
          <p className="text-[15px] text-muted">
            Planos disponíveis para contratação pelos alunos.
          </p>
        </div>
        <Button
          ref={createButtonRef}
          onClick={form.openCreate}
          className="shrink-0 self-start whitespace-nowrap sm:self-auto"
        >
          <Plus aria-hidden="true" className="size-4" />
          Novo plano
        </Button>
      </header>

      <PlansAdminContent admin={admin} />

      <PlanFormDialog
        isOpen={form.isOpen}
        isEditing={form.isEditing}
        form={form.form}
        submission={{ isPending: form.isSaving, error: form.saveError, submit: form.submit }}
        onClose={form.close}
      />
      <DeletePlanDialog
        isOpen={deletion.isDialogOpen}
        planName={deletion.target?.name ?? ''}
        submission={{
          isPending: deletion.isDeleting,
          error: deletion.deleteError,
          submit: deletion.confirm,
        }}
        onCancel={deletion.cancel}
      />
    </div>
  );
}
