import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { ProfileFormValues } from '../schemas/profile-form-schema';

type ChangePasswordFieldsProps = {
  form: UseFormReturn<ProfileFormValues>;
  isDisabled: boolean;
};

// Bloco opcional: sem nova senha, nenhum campo deste bloco é enviado.
export function ChangePasswordFields({
  form,
  isDisabled,
}: ChangePasswordFieldsProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <fieldset className="flex flex-col gap-5 border-t border-border pt-5">
      <legend className="text-sm font-semibold text-foreground">Alterar senha (opcional)</legend>

      <Field label="Senha atual" error={errors.currentPassword?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register('currentPassword')}
            type="password"
            autoComplete="current-password"
            readOnly={isDisabled}
          />
        )}
      </Field>

      <Field label="Nova senha" error={errors.newPassword?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register('newPassword')}
            type="password"
            autoComplete="new-password"
            readOnly={isDisabled}
          />
        )}
      </Field>

      <Field label="Confirmar nova senha" error={errors.confirmPassword?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register('confirmPassword')}
            type="password"
            autoComplete="new-password"
            readOnly={isDisabled}
          />
        )}
      </Field>
    </fieldset>
  );
}
