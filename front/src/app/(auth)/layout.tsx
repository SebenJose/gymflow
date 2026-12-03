import { Dumbbell } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { AuthBackdrop } from '@/features/auth';

type AuthLayoutProps = {
  children: ReactNode;
};

// Painel de marca só a partir de xl: entre md e xl ele sobreporia o cartão, que fica à esquerda.
export default function AuthLayout({ children }: AuthLayoutProps): ReactElement {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden bg-background px-4 py-12 md:flex-row md:justify-start md:px-[120px]">
      <AuthBackdrop />
      <section className="flex w-full max-w-[460px] flex-col gap-[22px] rounded-2xl border border-border-strong bg-surface/95 p-6 shadow-2xl backdrop-blur-xl md:p-10">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary">
            <Dumbbell aria-hidden="true" className="size-4 text-primary-foreground" />
          </span>
          <span className="text-lg font-semibold tracking-[-0.4px] text-foreground">gymflow</span>
        </div>
        {children}
      </section>

      <aside className="hidden flex-col gap-4 xl:absolute xl:right-[120px] xl:bottom-16 xl:flex xl:w-[420px]">
        <p className="text-[26px]/[34px] font-semibold tracking-[-0.8px] text-foreground">
          Ficha de treino, aulas coletivas e frequência. Tudo no seu celular desde o primeiro dia.
        </p>
        <p className="text-[15px] text-muted">gymflow para alunos</p>
      </aside>
    </main>
  );
}
