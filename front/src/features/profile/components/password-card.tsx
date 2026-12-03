'use client';

import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { usePasswordChangeForm } from '../hooks/use-password-change-form';
import { FormAlert } from './form-alert';

export function PasswordCard(): ReactElement {
  const { form, submission } = usePasswordChangeForm();
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <Card>
      <form noValidate onSubmit={submission.submit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-foreground">Senha e acesso</h2>
          <p className="text-sm text-muted">Recomendamos trocar a senha a cada 6 meses</p>
        </div>
        <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <Field label="Senha atual" error={errors.currentPassword?.message}>
            {(props) => (
              <Input
                {...props}
                {...register('currentPassword')}
                type="password"
                autoComplete="current-password"
                readOnly={submission.isPending}
              />
            )}
          </Field>
          <Field label="Nova senha" error={errors.newPassword?.message}>
            {(props) => (
              <Input
                {...props}
                {...register('newPassword')}
                type="password"
                autoComplete="new-password"
                readOnly={submission.isPending}
              />
            )}
          </Field>
          <Button
            type="submit"
            variant="secondary"
            isLoading={submission.isPending}
            className="sm:mt-7"
          >
            Atualizar senha
          </Button>
        </div>
        {submission.error === undefined ? null : <FormAlert message={submission.error} />}
      </form>
    </Card>
  );
}
