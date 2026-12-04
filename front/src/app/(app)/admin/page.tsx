import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { OverviewScreen } from '@/features/admin';

export const metadata: Metadata = {
  title: 'Visão geral',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function AdminOverviewPage(): ReactElement {
  return <OverviewScreen />;
}
