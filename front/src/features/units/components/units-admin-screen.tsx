'use client';

import { Plus } from 'lucide-react';
import { useEffect, useRef, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { useUnitsAdmin } from '../hooks/use-units-admin';
import { DeleteUnitDialog } from './delete-unit-dialog';
import { UnitFormPanel } from './unit-form-panel';
import { UnitsAdminContent } from './units-admin-content';

// Container da gestão de unidades: liga o hook aos componentes e cuida do foco.
export function UnitsAdminScreen(): ReactElement {
  const createButtonRef = useRef<HTMLButtonElement>(null);
  // O botão da linha excluída some, então o foco vai para "Nova unidade".
  const admin = useUnitsAdmin(() => createButtonRef.current?.focus());
  const { form, deletion } = admin;

  // Ao fechar o painel (cancelar, Esc ou salvar), o foco que estava nele volta para "Nova unidade".
  const wasOpen = useRef(form.isOpen);
  useEffect(() => {
    if (wasOpen.current && !form.isOpen) createButtonRef.current?.focus();
    wasOpen.current = form.isOpen;
  }, [form.isOpen]);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl">
            Unidades
          </h1>
          <p className="text-[15px] text-muted">
            Unidades da academia. Os instrutores de cada uma são definidos em Usuários.
          </p>
        </div>
        <Button
          ref={createButtonRef}
          onClick={form.openCreate}
          className="shrink-0 self-start whitespace-nowrap sm:self-auto"
        >
          <Plus aria-hidden="true" className="size-4" />
          Nova unidade
        </Button>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        {form.isOpen ? (
          <div className="lg:order-last">
            <UnitFormPanel key={form.editingUnit?.id ?? 'nova'} unitForm={form} />
          </div>
        ) : null}
        <div className={form.isOpen ? '' : 'lg:col-span-2'}>
          <UnitsAdminContent admin={admin} />
        </div>
      </div>

      <DeleteUnitDialog
        isOpen={deletion.isDialogOpen}
        unitName={deletion.target?.name ?? ''}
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
