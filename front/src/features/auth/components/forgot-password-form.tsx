'use client';

import { MailCheck, Mail } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useForgotPassword } from '../hooks/use-forgot-password';
import { useRedirectIfSignedIn } from '../hooks/use-redirect-if-signed-in';
import { AuthFooterLink } from './auth-footer-link';
import { AuthHeading } from './auth-heading';
import { FormError } from './form-error';

// Validade do link definida na API (password-reset.service).
const RESET_LINK_VALIDITY_MINUTES = 30;

export function ForgotPasswordForm(): ReactElement | null {
  const isRedirecting = useRedirectIfSignedIn();
  const { form, onSubmit, serverError, isSubmitting, sentTo } = useForgotPassword();
  const {
    register,
    formState: { errors },
  } = form;

  if (isRedirecting) return null;

  if (sentTo !== undefined) {
    return (
      <>
        <span className="grid size-12 place-items-center rounded-xl bg-primary/15 text-primary">
          <MailCheck aria-hidden="true" className="size-6" />
        </span>
        <div role="status">
          <AuthHeading
            title="Confira seu e-mail"
            subtitle={
              <>
                Se existir uma conta com <span className="text-foreground">{sentTo}</span>, enviamos
                um link para criar uma nova senha. Ele vale por {RESET_LINK_VALIDITY_MINUTES}{' '}
                minutos.
              </>
            }
          />
        </div>
        <AuthFooterLink prompt="Lembrou a senha?" href="/login" label="Entrar" />
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title="Recuperar senha"
        subtitle={
          <>
            Informe o <span className="whitespace-nowrap">e-mail</span> da sua conta e enviaremos um
            link para criar uma nova senha.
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
        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
          Enviar link
        </Button>
        {serverError ? <FormError error={serverError} /> : null}
      </form>
      <AuthFooterLink prompt="Lembrou a senha?" href="/login" label="Entrar" />
    </>
  );
}
