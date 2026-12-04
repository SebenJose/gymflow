import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import type { ClassFormValues } from '../schemas/class-form-schema';
import type { Instructor } from '../schemas/instructor-schema';

const LOAD_ERROR_MESSAGE = 'Não foi possível carregar os instrutores desta unidade.';

type ClassInstructorFieldProps = {
  form: UseFormReturn<ClassFormValues>;
  // Quem atua na unidade escolhida.
  instructors: readonly Instructor[];
  // Definido quando a lista falhou: aparece o erro com "Tentar de novo".
  onRetry: (() => void) | undefined;
  isDisabled: boolean;
  // Texto da opção vazia: "Sem instrutor" ou, para o instrutor criando aula, "Você".
  emptyLabel: string;
};

export function ClassInstructorField({
  form,
  instructors,
  onRetry,
  isDisabled,
  emptyLabel,
}: ClassInstructorFieldProps): ReactElement {
  const error = form.formState.errors.instructorId?.message;

  return (
    <Field
      label="Instrutor"
      error={onRetry === undefined ? error : LOAD_ERROR_MESSAGE}
      labelAction={
        onRetry === undefined ? undefined : (
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer text-[13px] font-medium text-primary hover:underline"
          >
            Tentar de novo
          </button>
        )
      }
    >
      {(controlProps) => (
        <Select {...controlProps} {...form.register('instructorId')} disabled={isDisabled}>
          <option value="">{emptyLabel}</option>
          {instructors.map((instructor) => (
            <option key={instructor.id} value={instructor.id}>
              {instructor.name}
            </option>
          ))}
        </Select>
      )}
    </Field>
  );
}
