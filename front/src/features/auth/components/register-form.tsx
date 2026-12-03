'use client';

import { Lock, Mail, User } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { AuthFooterLink } from './auth-footer-link';
import { AuthHeading } from './auth-heading';
import { FormError } from './form-error';
import { PasswordStrengthMeter } from './password-strength-meter';
import { useRegister } from '../hooks/use-register';
import { useRedirectIfSignedIn } from '../hooks/use-redirect-if-signed-in';

export function RegisterForm(): ReactElement | null {
  const isRedirecting = useRedirectIfSignedIn();
  const { form, onSubmit, serverError, isSubmitting } = useRegister();
  const {
    register,
    watch,
    formState: { errors },
  } = form;

  if (isRedirecting) return null;

  return (
    <>
      <AuthHeading
        title="Criar conta de aluno"
        subtitle="Depois do cadastro você escolhe seu plano."
      />

      <form
        onSubmit={onSubmit}
        noValidate
        aria-busy={isSubmitting || undefined}
        className="flex flex-col gap-5"
      >
        <Field label="Nome completo" error={errors.name?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('name')}
              autoComplete="name"
              icon={User}
              readOnly={isSubmitting}
            />
          )}
        </Field>

        <Field label="E-mail" error={errors.email?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('email')}
              type="email"
              autoComplete="email"
              icon={Mail}
              readOnly={isSubmitting}
            />
          )}
        </Field>

        <Field label="Senha" error={errors.password?.message}>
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

        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
          Criar conta
        </Button>

        {serverError ? <FormError error={serverError} /> : null}
      </form>

      <AuthFooterLink prompt="Já tem conta?" href="/login" label="Entrar" />
    </>
  );
}
