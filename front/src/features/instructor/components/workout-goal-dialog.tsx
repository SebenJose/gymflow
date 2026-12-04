'use client';

import { CircleAlert, Target } from 'lucide-react';
import { useId, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { UseWorkoutGoalEditorResult } from '../hooks/use-workout-goal-editor';
import { MONTHLY_GOAL_MAX, MONTHLY_GOAL_MIN } from '../schemas/workout-goal-form-schema';

type WorkoutGoalDialogProps = {
  editor: UseWorkoutGoalEditorResult;
  hasGoal: boolean;
};

// O botão de envio fica no rodapé, fora do <form>: aponta para o form pelo atributo `form`.
export function WorkoutGoalDialog({ editor, hasGoal }: WorkoutGoalDialogProps): ReactElement {
  const formId = useId();
  const { submission, form } = editor;

  return (
    <Dialog
      open={editor.isOpen}
      onClose={editor.close}
      title="Meta do mês"
      icon={Target}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submission.isPending}
            onClick={editor.close}
          >
            Cancelar
          </Button>
          <Button type="submit" form={formId} className="flex-1" isLoading={submission.isPending}>
            Salvar meta
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={submission.submit} className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Quantos dias de treino o aluno deve fazer por mês. Aparece no Início e na Frequência dele.
        </p>
        <Field label="Treinos por mês" error={form.formState.errors.goal?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...form.register('goal')}
              type="number"
              inputMode="numeric"
              min={MONTHLY_GOAL_MIN}
              max={MONTHLY_GOAL_MAX}
              readOnly={submission.isPending}
            />
          )}
        </Field>
        {hasGoal ? (
          <button
            type="button"
            disabled={submission.isPending}
            onClick={() => void editor.remove()}
            className="w-fit cursor-pointer text-sm font-medium text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            Remover a meta
          </button>
        ) : null}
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
