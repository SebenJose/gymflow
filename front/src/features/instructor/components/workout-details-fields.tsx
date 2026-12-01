import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { WorkoutFormValues } from '../schemas/workout-form-schema';

export function WorkoutDetailsFields(): ReactElement {
  const {
    register,
    formState: { errors },
  } = useFormContext<WorkoutFormValues>();

  return (
    <Card className="flex flex-col gap-5">
      <Field label="Nome da ficha" error={errors.name?.message}>
        {(controlProps) => <Input {...controlProps} {...register('name')} />}
      </Field>
      <Field label="Observação para o aluno (opcional)" error={errors.notes?.message}>
        {(controlProps) => <Textarea {...controlProps} {...register('notes')} rows={3} />}
      </Field>
    </Card>
  );
}
