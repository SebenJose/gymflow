import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { PersonalDataValues } from '../schemas/personal-data-schema';

type PersonalDataFieldsProps = {
  form: UseFormReturn<PersonalDataValues>;
  email: string;
  // CPF já salvo não se altera por aqui: a API não deixa apagar, e corrigir passa pela academia.
  isCpfLocked: boolean;
  isDisabled: boolean;
};

export function PersonalDataFields({
  form,
  email,
  isCpfLocked,
  isDisabled,
}: PersonalDataFieldsProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Nome completo" error={errors.name?.message}>
        {(props) => (
          <Input {...props} {...register('name')} autoComplete="name" readOnly={isDisabled} />
        )}
      </Field>
      <Field label="Telefone" error={errors.phone?.message}>
        {(props) => (
          <Input
            {...props}
            {...register('phone')}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(11) 98765-4321"
            readOnly={isDisabled}
          />
        )}
      </Field>
      <Field label="E-mail">
        {(props) => <Input {...props} value={email} readOnly autoComplete="email" />}
      </Field>
      <Field label="Data de nascimento" error={errors.birthDate?.message}>
        {(props) => (
          <Input
            {...props}
            {...register('birthDate')}
            type="date"
            autoComplete="bday"
            className="scheme-dark"
            readOnly={isDisabled}
          />
        )}
      </Field>
      <Field label="CPF" error={errors.cpf?.message}>
        {(props) => (
          <Input
            {...props}
            {...register('cpf')}
            inputMode="numeric"
            placeholder="000.000.000-00"
            readOnly={isDisabled || isCpfLocked}
            className={isCpfLocked ? 'text-muted' : undefined}
          />
        )}
      </Field>
    </div>
  );
}
