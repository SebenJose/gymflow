import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { SwitchField } from '@/components/ui/switch-field';
import { Textarea } from '@/components/ui/textarea';
import {
  PLAN_MAX_DURATION_MONTHS,
  PLAN_MIN_DURATION_MONTHS,
  type PlanFormValues,
} from '../schemas/plan-form-schema';
import { planStatusSchema } from '../schemas/plan-schema';
import { PLAN_STATUS_LABELS } from '../utils/plan-status';

const PLAN_STATUSES = planStatusSchema.options;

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
        <Field label="Preço mensal (R$)" error={errors.monthlyPrice?.message}>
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

      <Field label="Benefícios (um por linha)" error={errors.benefits?.message}>
        {(controlProps) => (
          <Textarea
            {...controlProps}
            {...register('benefits')}
            rows={4}
            placeholder={'Musculação ilimitada\nAulas coletivas'}
            readOnly={isDisabled}
          />
        )}
      </Field>

      <Field label="Status" error={errors.status?.message}>
        {(controlProps) => (
          <Select {...controlProps} {...register('status')} disabled={isDisabled}>
            {PLAN_STATUSES.map((status) => (
              <option key={status} value={status}>
                {PLAN_STATUS_LABELS[status]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <p className="-mt-2 text-[13px] text-muted">
        Só planos ativos aparecem para contratação. Rascunho ainda não foi publicado.
      </p>

      <SwitchField
        label="Mais popular"
        hint="Destaca este plano na vitrine; o destaque sai do plano anterior"
        disabled={isDisabled}
        {...register('isFeatured')}
      />
    </>
  );
}
