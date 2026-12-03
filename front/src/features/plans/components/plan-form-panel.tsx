'use client';

import { CircleAlert, X } from 'lucide-react';
import { useEffect, useId, type KeyboardEvent, type ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import type { Submission } from '@/lib/submission';
import type { PlanFormValues } from '../schemas/plan-form-schema';
import { PlanFormFields } from './plan-form-fields';

type PlanFormPanelProps = {
  // Nome do plano em edição; undefined quando o painel cria um plano novo.
  editingName: string | undefined;
  form: UseFormReturn<PlanFormValues>;
  submission: Submission;
  onClose: () => void;
};

// Painel ao lado da tabela (no celular, acima dela). Abre com o foco no nome e fecha com Esc.
export function PlanFormPanel({
  editingName,
  form,
  submission,
  onClose,
}: PlanFormPanelProps): ReactElement {
  const formId = useId();
  const titleId = useId();
  const { setFocus } = form;

  useEffect(() => {
    setFocus('name');
  }, [setFocus, editingName]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === 'Escape') onClose();
  };

  return (
    <section
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 lg:sticky lg:top-6"
    >
      <header className="flex items-center justify-between gap-4">
        <h2 id={titleId} className="truncate text-lg font-semibold text-foreground">
          {editingName === undefined ? 'Novo plano' : `Editar ${editingName}`}
        </h2>
        <button
          type="button"
          aria-label="Fechar painel"
          disabled={submission.isPending}
          onClick={onClose}
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </header>

      <form id={formId} noValidate onSubmit={submission.submit} className="flex flex-col gap-5">
        <PlanFormFields form={form} isDisabled={submission.isPending} />
        {submission.error ? (
          <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
            <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
            {submission.error}
          </p>
        ) : null}
      </form>

      <footer className="flex gap-3">
        <Button
          variant="secondary"
          className="flex-1"
          disabled={submission.isPending}
          onClick={onClose}
        >
          Cancelar
        </Button>
        <Button type="submit" form={formId} className="flex-1" isLoading={submission.isPending}>
          Salvar plano
        </Button>
      </footer>
    </section>
  );
}
