import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { ProfileScreen } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Meu perfil',
};

// Renderizada dentro do shell do grupo (app): a página só compõe, sem outro <main>.
export default function PerfilPage(): ReactElement {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl">
          Meu perfil
        </h1>
        <p className="text-sm text-muted">Seus dados de cadastro e a sua matrícula.</p>
      </header>
      <ProfileScreen />
    </div>
  );
}
