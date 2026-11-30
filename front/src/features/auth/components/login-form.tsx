'use client';

import { Lock, Mail } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { FormError } from './form-error';
import { useLogin } from '../hooks/use-login';
import { useRedirectIfSignedIn } from '../hooks/use-redirect-if-signed-in';

export function LoginForm(): ReactElement | null {
  const isRedirecting = useRedirectIfSignedIn();
  const { form, onSubmit, serverError, isSubmitting } = useLogin();
  const {
    register,
    formState: { errors },
  } = form;

  if (isRedirecting) return null;

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-[26px] font-semibold tracking-[-0.8px] text-foreground">
          Entrar na sua conta
        </h1>
        <p className="text-base text-muted">Bom te ver de novo. Acesse com seu e-mail.</p>
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        aria-busy={isSubmitting || undefined}
        className="flex flex-col gap-5"
      >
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
              autoComplete="current-password"
              icon={Lock}
              readOnly={isSubmitting}
            />
          )}
        </Field>

        {serverError ? <FormError error={serverError} /> : null}

        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
          Entrar
        </Button>
      </form>

      <p className="text-center text-[15px] text-muted">
        Ainda não tem conta?{' '}
        <Link href="/cadastro" className="font-semibold text-primary hover:underline">
          Criar conta de aluno
        </Link>
      </p>
    </>
  );
}
