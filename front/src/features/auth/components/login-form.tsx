'use client';

import { Lock, Mail } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { AuthFooterLink } from './auth-footer-link';
import { AuthHeading } from './auth-heading';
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
      <AuthHeading
        title="Entrar na sua conta"
        subtitle={
          <>
            Bom te ver de novo. Acesse com seu <span className="whitespace-nowrap">e-mail.</span>
          </>
        }
      />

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

        <Field
          label="Senha"
          error={errors.password?.message}
          labelAction={
            <Link href="/esqueci-senha" className="text-sm text-primary hover:underline">
              Esqueceu a senha?
            </Link>
          }
        >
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

        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
          Entrar
        </Button>

        {serverError ? <FormError error={serverError} /> : null}
      </form>

      <AuthFooterLink prompt="Ainda não tem conta?" href="/cadastro" label="Criar conta de aluno" />
    </>
  );
}
