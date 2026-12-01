import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  PLAN_MAX_DURATION_MONTHS,
  PLAN_MIN_DURATION_MONTHS,
  type PlanFormValues,
} from '../schemas/plan-form-schema';

type PlanFormFieldsProps = {
  form: UseFormReturn<PlanFormValues>;
  isDisabled: boolean;
};

// Campos do cadastro/edição. Ligados ao RHF por register; a validação mora no schema Zod.
export function PlanFormFields({ form, isDisabled }: PlanFormFieldsProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <>
      <Field label="Nome" error={errors.name?.message}>
        {(controlProps) => (
          <Input {...controlProps} {...register('name')} autoComplete="off" readOnly={isDisabled} />
        )}
      </Field>

      <Field label="Descrição" error={errors.description?.message}>
        {(controlProps) => (
          <Textarea {...controlProps} {...register('description')} readOnly={isDisabled} />
        )}
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Mensalidade (R$)" error={errors.monthlyPrice?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('monthlyPrice')}
              inputMode="decimal"
              placeholder="0,00"
              readOnly={isDisabled}
            />
          )}
        </Field>

        <Field label="Duração (meses)" error={errors.durationMonths?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('durationMonths', { valueAsNumber: true })}
              type="number"
              inputMode="numeric"
              min={PLAN_MIN_DURATION_MONTHS}
              max={PLAN_MAX_DURATION_MONTHS}
              step={1}
              readOnly={isDisabled}
            />
          )}
        </Field>
      </div>

      <label className="flex cursor-pointer items-center justify-between gap-4">
        <span className="flex flex-col gap-1">
          <span className="text-sm font-medium text-foreground">Disponível para contratação</span>
          <span className="text-[13px] text-muted">Alunos veem este plano na página de planos</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          disabled={isDisabled}
          className="peer sr-only"
          {...register('isActive')}
        />
        <span
          aria-hidden="true"
          className="flex h-6 w-11 shrink-0 items-center rounded-full border border-border-strong bg-surface-2 p-0.5 transition-colors peer-checked:justify-end peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface peer-disabled:opacity-60"
        >
          <span className="size-5 rounded-full bg-foreground" />
        </span>
      </label>
    </>
  );
}
