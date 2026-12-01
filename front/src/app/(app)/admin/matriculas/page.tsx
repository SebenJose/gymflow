import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { SubscriptionsScreen } from '@/features/admin';

export const metadata: Metadata = {
  title: 'Matrículas e mensalidades',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function AdminSubscriptionsPage(): ReactElement {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-[28px] font-semibold tracking-[-0.8px] text-foreground md:text-2xl">
          Matrículas e mensalidades
        </h1>
        <p className="text-[15px] text-muted">Situação das matrículas e pagamentos dos alunos.</p>
      </header>
      <SubscriptionsScreen />
    </div>
  );
}
