'use client';

import { Lock, Mail, User } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { FormError } from './form-error';
import { useRegister } from '../hooks/use-register';
import { useRedirectIfSignedIn } from '../hooks/use-redirect-if-signed-in';

export function RegisterForm(): ReactElement | null {
  const isRedirecting = useRedirectIfSignedIn();
  const { form, onSubmit, serverError, isSubmitting } = useRegister();
  const {
    register,
    formState: { errors },
  } = form;

  if (isRedirecting) return null;

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-[26px] font-semibold tracking-[-0.8px] text-foreground">
          Criar conta de aluno
        </h1>
        <p className="text-base text-muted">Depois do cadastro você escolhe seu plano.</p>
      </div>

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

        {serverError ? <FormError error={serverError} /> : null}

        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
          Criar conta
        </Button>
      </form>

      <p className="text-center text-[15px] text-muted">
        Já tem conta?{' '}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Entrar
        </Link>
      </p>
    </>
  );
}
