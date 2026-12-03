import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { AssessmentFormValues } from '../schemas/assessment-form-schema';

type AssessmentFormFieldsProps = {
  form: UseFormReturn<AssessmentFormValues>;
  isDisabled: boolean;
};

export function AssessmentFormFields({
  form,
  isDisabled,
}: AssessmentFormFieldsProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Data da avaliação" error={errors.assessedOn?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('assessedOn')}
              type="date"
              readOnly={isDisabled}
            />
          )}
        </Field>
        <Field label="Próxima reavaliação (opcional)" error={errors.nextAssessmentOn?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('nextAssessmentOn')}
              type="date"
              readOnly={isDisabled}
            />
          )}
        </Field>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Peso (kg)" error={errors.weightKg?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('weightKg')}
              inputMode="decimal"
              placeholder="72,5"
              readOnly={isDisabled}
            />
          )}
        </Field>
        <Field label="Gordura corporal (%, opcional)" error={errors.bodyFatPercent?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('bodyFatPercent')}
              inputMode="decimal"
              placeholder="18,5"
              readOnly={isDisabled}
            />
          )}
        </Field>
      </div>
      <Field label="Observações (opcional)" error={errors.notes?.message}>
        {(controlProps) => (
          <Textarea {...controlProps} {...register('notes')} rows={3} readOnly={isDisabled} />
        )}
      </Field>
    </>
  );
}
