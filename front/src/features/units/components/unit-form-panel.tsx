'use client';

import { CircleAlert, X } from 'lucide-react';
import { useEffect, useId, type KeyboardEvent, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { UseUnitFormResult } from '../hooks/use-unit-form';
import { UnitFormFields } from './unit-form-fields';

type UnitFormPanelProps = {
  unitForm: UseUnitFormResult;
};

// Painel ao lado da tabela (no celular, acima dela), como na gestão de planos. Abre com o foco
// no nome e fecha com Esc.
export function UnitFormPanel({ unitForm }: UnitFormPanelProps): ReactElement {
  const { form, editingUnit, isSaving, saveError, submit, close } = unitForm;
  const formId = useId();
  const titleId = useId();
  const { setFocus } = form;

  useEffect(() => {
    setFocus('name');
  }, [setFocus, editingUnit]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === 'Escape') close();
  };

  return (
    <section
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 lg:sticky lg:top-6"
    >
      <header className="flex items-center justify-between gap-4">
        <h2 id={titleId} className="truncate text-lg font-semibold text-foreground">
          {editingUnit === undefined ? 'Nova unidade' : `Editar ${editingUnit.name}`}
        </h2>
        <button
          type="button"
          aria-label="Fechar painel"
          disabled={isSaving}
          onClick={close}
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </header>

      <form id={formId} noValidate onSubmit={submit} className="flex flex-col gap-5">
        <UnitFormFields
          form={form}
          isEditing={editingUnit !== undefined}
          isCurrentDefault={editingUnit?.isDefault ?? false}
          isDisabled={isSaving}
        />
        {saveError ? (
          <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
            <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
            {saveError}
          </p>
        ) : null}
      </form>

      <footer className="flex gap-3">
        <Button variant="secondary" className="flex-1" disabled={isSaving} onClick={close}>
          Cancelar
        </Button>
        <Button type="submit" form={formId} className="flex-1" isLoading={isSaving}>
          Salvar unidade
        </Button>
      </footer>
    </section>
  );
}
