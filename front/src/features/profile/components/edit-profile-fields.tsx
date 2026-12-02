import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { ProfileFormValues } from '../schemas/profile-form-schema';

type EditProfileFieldsProps = {
  form: UseFormReturn<ProfileFormValues>;
  email: string;
  isDisabled: boolean;
};

// E-mail é só leitura: a API não aceita alterá-lo por este fluxo.
export function EditProfileFields({
  form,
  email,
  isDisabled,
}: EditProfileFieldsProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <>
      <Field label="Nome" error={errors.name?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register('name')}
            autoComplete="name"
            readOnly={isDisabled}
          />
        )}
      </Field>

      <Field label="E-mail">
        {(controlProps) => <Input {...controlProps} value={email} readOnly autoComplete="email" />}
      </Field>
    </>
  );
}
