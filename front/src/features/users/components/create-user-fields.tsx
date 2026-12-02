import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ROLE_LABEL, USER_ROLES } from '@/lib/roles';
import type { CreateUserInput } from '../schemas/create-user-schema';

type CreateUserFieldsProps = {
  form: UseFormReturn<CreateUserInput>;
  isDisabled: boolean;
};

// Campos do cadastro feito pelo admin. Ligados ao RHF por register; a validação mora no schema Zod.
export function CreateUserFields({ form, isDisabled }: CreateUserFieldsProps): ReactElement {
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

      <Field label="E-mail" error={errors.email?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register('email')}
            type="email"
            autoComplete="off"
            readOnly={isDisabled}
          />
        )}
      </Field>

      <Field label="Senha inicial" error={errors.password?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register('password')}
            type="password"
            autoComplete="new-password"
            readOnly={isDisabled}
          />
        )}
      </Field>

      <Field label="Papel" error={errors.role?.message}>
        {(controlProps) => (
          <Select {...controlProps} {...register('role')} disabled={isDisabled}>
            {USER_ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABEL[role]}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </>
  );
}
