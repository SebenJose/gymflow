'use client';

import { CircleCheck, Lock } from 'lucide-react';
import type { ReactElement } from 'react';
import { LinkButton } from '@/components/ui/link-button';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useResetPassword } from '../hooks/use-reset-password';
import { AuthFooterLink } from './auth-footer-link';
import { AuthHeading } from './auth-heading';
import { FormError } from './form-error';
import { PasswordStrengthMeter } from './password-strength-meter';

type ResetPasswordFormProps = {
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps): ReactElement {
  const { form, onSubmit, serverError, isSubmitting, isDone } = useResetPassword(token);
  const {
    register,
    watch,
    formState: { errors },
  } = form;

  if (isDone) {
    return (
      <>
        <span className="grid size-12 place-items-center rounded-xl bg-success/15 text-success">
          <CircleCheck aria-hidden="true" className="size-6" />
        </span>
        <div role="status">
          <AuthHeading
            title="Senha redefinida"
            subtitle="Por segurança, encerramos as sessões abertas. Entre com a nova senha."
          />
        </div>
        <LinkButton href="/login" variant="primary" className="h-12 w-full text-base">
          Entrar
        </LinkButton>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="Criar nova senha" subtitle="Use pelo menos 8 caracteres." />
      <form
        onSubmit={onSubmit}
        noValidate
        aria-busy={isSubmitting || undefined}
        className="flex flex-col gap-5"
      >
        <Field label="Nova senha" error={errors.password?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('password')}
              type="password"
              autoComplete="new-password"
              icon={Lock}
              readOnly={isSubmitting}
            />
          )}
        </Field>
        <PasswordStrengthMeter password={watch('password')} />
        <Field label="Confirmar nova senha" error={errors.confirmPassword?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('confirmPassword')}
              type="password"
              autoComplete="new-password"
              icon={Lock}
              readOnly={isSubmitting}
            />
          )}
        </Field>
        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
          Salvar nova senha
        </Button>
        {serverError ? <FormError error={serverError} /> : null}
      </form>
      <AuthFooterLink prompt="O link venceu?" href="/esqueci-senha" label="Pedir outro" />
    </>
  );
}
