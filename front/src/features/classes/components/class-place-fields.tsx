import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CLASS_ROOM_MAX_LENGTH, type ClassFormValues } from '../schemas/class-form-schema';
import type { UnitOption } from '../schemas/unit-schema';

const UNIT_PLACEHOLDER_LABEL = 'Escolha a unidade';
const ROOM_PLACEHOLDER = 'Ex.: Sala 2';

type ClassPlaceFieldsProps = {
  form: UseFormReturn<ClassFormValues>;
  units: readonly UnitOption[];
  isDisabled: boolean;
};

// Onde a aula acontece: a unidade (obrigatória) e a sala dentro dela (opcional).
export function ClassPlaceFields({ form, units, isDisabled }: ClassPlaceFieldsProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Unidade" error={errors.unitId?.message}>
        {(controlProps) => (
          <Select {...controlProps} {...register('unitId')} disabled={isDisabled}>
            <option value="" disabled>
              {UNIT_PLACEHOLDER_LABEL}
            </option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Field label="Sala (opcional)" error={errors.room?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register('room')}
            placeholder={ROOM_PLACEHOLDER}
            maxLength={CLASS_ROOM_MAX_LENGTH}
            autoComplete="off"
            readOnly={isDisabled}
          />
        )}
      </Field>
    </div>
  );
}
