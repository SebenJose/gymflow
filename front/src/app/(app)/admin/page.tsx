import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { OverviewScreen } from '@/features/admin';

export const metadata: Metadata = {
  title: 'Visão geral',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function AdminOverviewPage(): ReactElement {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl">
          Visão geral
        </h1>
        <p className="text-[15px] text-muted">Resumo da academia.</p>
      </header>
      <OverviewScreen />
    </div>
  );
}
