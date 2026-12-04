import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { WORKOUT_GOAL_LABELS } from '@/features/workouts';
import {
  WORKOUT_MAX_WEEKLY_FREQUENCY,
  WORKOUT_MIN_WEEKLY_FREQUENCY,
  type WorkoutFormValues,
} from '../schemas/workout-form-schema';

const NOT_DEFINED_LABEL = 'Não definido';
const GOAL_OPTIONS = Object.entries(WORKOUT_GOAL_LABELS);
const FREQUENCY_OPTIONS = Array.from(
  { length: WORKOUT_MAX_WEEKLY_FREQUENCY - WORKOUT_MIN_WEEKLY_FREQUENCY + 1 },
  (_, index) => String(WORKOUT_MIN_WEEKLY_FREQUENCY + index),
);

export function WorkoutDetailsFields(): ReactElement {
  const {
    register,
    formState: { errors },
  } = useFormContext<WorkoutFormValues>();

  return (
    <Card className="flex flex-col gap-5">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Field label="Nome da ficha" error={errors.name?.message}>
          {(controlProps) => <Input {...controlProps} {...register('name')} />}
        </Field>
        <Field label="Foco (opcional)" error={errors.focus?.message}>
          {(controlProps) => (
            <Input {...controlProps} {...register('focus')} placeholder="Ex.: Peito e tríceps" />
          )}
        </Field>
        <Field label="Objetivo" error={errors.goal?.message}>
          {(controlProps) => (
            <Select {...controlProps} {...register('goal')}>
              <option value="">{NOT_DEFINED_LABEL}</option>
              {GOAL_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Frequência sugerida" error={errors.weeklyFrequency?.message}>
          {(controlProps) => (
            <Select {...controlProps} {...register('weeklyFrequency')}>
              <option value="">{NOT_DEFINED_LABEL}</option>
              {FREQUENCY_OPTIONS.map((times) => (
                <option key={times} value={times}>
                  {times}× por semana
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Observação para o aluno (opcional)" error={errors.notes?.message}>
        {(controlProps) => <Textarea {...controlProps} {...register('notes')} rows={3} />}
      </Field>
    </Card>
  );
}
