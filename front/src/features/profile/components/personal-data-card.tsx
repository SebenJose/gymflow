'use client';

import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePersonalDataForm } from '../hooks/use-personal-data-form';
import type { Profile } from '../schemas/profile-schema';
import { FormAlert } from './form-alert';
import { PersonalDataFields } from './personal-data-fields';

type PersonalDataCardProps = {
  profile: Profile;
  onSaved: () => void;
};

// Só o aluno tem matrícula; para a equipe o texto fala apenas do cadastro.
function describePersonalData(profile: Profile): string {
  const purpose =
    profile.role === 'student' ? 'Usados na sua matrícula.' : 'Seus dados de cadastro na academia.';
  if (profile.cpf !== null) return `${purpose} Para corrigir o CPF, fale com a recepção.`;
  if (profile.role === 'student') return `${purpose} O CPF é pedido para contratar um plano.`;
  return purpose;
}

export function PersonalDataCard({ profile, onSaved }: PersonalDataCardProps): ReactElement {
  const { form, submission, discard } = usePersonalDataForm(profile, onSaved);
  const isDirty = form.formState.isDirty;
  const isCpfLocked = profile.cpf !== null;

  return (
    <Card>
      <form noValidate onSubmit={submission.submit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-foreground">Dados pessoais</h2>
          <p className="text-sm text-muted">{describePersonalData(profile)}</p>
        </div>
        <PersonalDataFields
          form={form}
          email={profile.email}
          isCpfLocked={isCpfLocked}
          isDisabled={submission.isPending}
        />
        {submission.error === undefined ? null : <FormAlert message={submission.error} />}
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            disabled={!isDirty || submission.isPending}
            onClick={discard}
          >
            Descartar
          </Button>
          <Button type="submit" disabled={!isDirty} isLoading={submission.isPending}>
            Salvar alterações
          </Button>
        </div>
      </form>
    </Card>
  );
}
