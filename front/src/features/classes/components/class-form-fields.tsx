import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { NO_INSTRUCTOR_TEXT } from '../lib/class-place';
import type { ClassFormValues } from '../schemas/class-form-schema';
import {
  CLASS_MAX_CAPACITY,
  CLASS_MAX_DURATION_MINUTES,
  CLASS_MIN_CAPACITY,
  CLASS_MIN_DURATION_MINUTES,
} from '../schemas/class-form-schema';
import type { Instructor } from '../schemas/instructor-schema';
import type { UnitOption } from '../schemas/unit-schema';
import { ClassPlaceFields } from './class-place-fields';

type ClassFormFieldsProps = {
  form: UseFormReturn<ClassFormValues>;
  instructors: readonly Instructor[];
  units: readonly UnitOption[];
  isDisabled: boolean;
};

// Campos da aula. Ligados ao RHF por register; a validação mora no schema Zod.
export function ClassFormFields({
  form,
  instructors,
  units,
  isDisabled,
}: ClassFormFieldsProps): ReactElement {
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

      <Field label="Instrutor" error={errors.instructorId?.message}>
        {(controlProps) => (
          <Select {...controlProps} {...register('instructorId')} disabled={isDisabled}>
            <option value="">{NO_INSTRUCTOR_TEXT}</option>
            {instructors.map((instructor) => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.name}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <ClassPlaceFields form={form} units={units} isDisabled={isDisabled} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Data" error={errors.date?.message}>
          {(controlProps) => (
            <Input {...controlProps} {...register('date')} type="date" readOnly={isDisabled} />
          )}
        </Field>

        <Field label="Horário" error={errors.time?.message}>
          {(controlProps) => (
            <Input {...controlProps} {...register('time')} type="time" readOnly={isDisabled} />
          )}
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Duração (minutos)" error={errors.durationMinutes?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('durationMinutes', { valueAsNumber: true })}
              type="number"
              inputMode="numeric"
              min={CLASS_MIN_DURATION_MINUTES}
              max={CLASS_MAX_DURATION_MINUTES}
              step={1}
              readOnly={isDisabled}
            />
          )}
        </Field>

        <Field label="Vagas" error={errors.capacity?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('capacity', { valueAsNumber: true })}
              type="number"
              inputMode="numeric"
              min={CLASS_MIN_CAPACITY}
              max={CLASS_MAX_CAPACITY}
              step={1}
              readOnly={isDisabled}
            />
          )}
        </Field>
      </div>
    </>
  );
}
