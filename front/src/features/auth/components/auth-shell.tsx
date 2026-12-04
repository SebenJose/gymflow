import { Dumbbell } from 'lucide-react';
import Image from 'next/image';
import type { ReactElement, ReactNode } from 'react';
import { AuthBackButton } from './auth-back-button';

// Fotos do protótipo (Unsplash), guardadas em `public/` para não depender do site externo.
const PHOTO_BY_SCREEN = {
  login: '/images/auth-login.jpg',
  register: '/images/auth-register.jpg',
} as const;

type AuthShellProps = {
  screen: keyof typeof PHOTO_BY_SCREEN;
  children: ReactNode;
};

/**
 * Fundo das telas de login e cadastro: foto em tela cheia, escurecida da esquerda (onde fica o
 * cartão) para a direita (onde a foto aparece), como no protótipo.
 * A foto é decorativa (`alt` vazio): o conteúdo da tela está todo no cartão.
 */
export function AuthShell({ screen, children }: AuthShellProps): ReactElement {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden bg-background px-4 pt-20 pb-12 md:flex-row md:justify-start md:px-[120px] md:py-12">
      <Image
        src={PHOTO_BY_SCREEN[screen]}
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-background/97 via-background/85 via-45% to-background/40"
      />

      <AuthBackButton />

      <section className="flex w-full max-w-[460px] flex-col gap-[22px] rounded-2xl border border-border-strong bg-surface/95 p-6 shadow-2xl backdrop-blur-xl md:p-10">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary">
            <Dumbbell aria-hidden="true" className="size-4 text-primary-foreground" />
          </span>
          <span className="text-lg font-semibold tracking-[-0.4px] text-foreground">gymflow</span>
        </div>
        {children}
      </section>

      {/* Só a partir de xl: entre md e xl a citação sobreporia o cartão, que fica à esquerda. */}
      <aside className="hidden flex-col gap-4 xl:absolute xl:right-[120px] xl:bottom-16 xl:flex xl:w-[420px]">
        <p className="text-[26px]/[34px] font-semibold tracking-[-0.8px] text-foreground">
          Ficha de treino, aulas coletivas e frequência. Tudo no seu celular desde o primeiro dia.
        </p>
        <p className="text-[15px] text-muted">gymflow para alunos</p>
      </aside>
    </main>
  );
}
