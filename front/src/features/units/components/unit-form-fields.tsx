import { CircleAlert } from 'lucide-react';
import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SwitchField } from '@/components/ui/switch-field';
import type { UnitFormValues } from '../schemas/unit-form-schema';

type UnitFormFieldsProps = {
  form: UseFormReturn<UnitFormValues>;
  // Edição da unidade que já é a padrão: ela não deixa de ser padrão nem pode ser desativada.
  isCurrentDefault: boolean;
  // Unidade nova nasce ativa e não padrão: os interruptores só aparecem na edição.
  isEditing: boolean;
  isDisabled: boolean;
};

export function UnitFormFields({
  form,
  isCurrentDefault,
  isEditing,
  isDisabled,
}: UnitFormFieldsProps): ReactElement {
  const {
    register,
    watch,
    formState: { errors },
  } = form;
  // Os interruptores travam um ao outro: a padrão precisa estar ativa (regra da API).
  const isActive = watch('isActive');
  const isDefault = watch('isDefault');

  return (
    <>
      <Field label="Nome" error={errors.name?.message}>
        {(controlProps) => (
          <Input {...controlProps} {...register('name')} autoComplete="off" readOnly={isDisabled} />
        )}
      </Field>

      <Field label="Endereço (opcional)" error={errors.address?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register('address')}
            autoComplete="off"
            placeholder="Rua, número e bairro"
            readOnly={isDisabled}
          />
        )}
      </Field>

      {isEditing ? (
        <>
          <SwitchField
            label="Ativa"
            hint={
              isDefault
                ? 'A unidade padrão fica sempre ativa'
                : 'Desativada, não recebe aulas, matrículas nem instrutores novos'
            }
            disabled={isDisabled || isDefault}
            {...register('isActive')}
          />
          {errors.isActive?.message ? (
            <p role="alert" className="-mt-2 flex items-center gap-1.5 text-[13px] text-danger">
              <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
              {errors.isActive.message}
            </p>
          ) : null}
          <SwitchField
            label="Unidade padrão"
            hint={
              isCurrentDefault
                ? 'Para trocar, marque outra unidade como padrão'
                : 'Usada quando a aula ou a matrícula não informa a unidade'
            }
            disabled={isDisabled || isCurrentDefault || !isActive}
            {...register('isDefault')}
          />
        </>
      ) : null}
    </>
  );
}
