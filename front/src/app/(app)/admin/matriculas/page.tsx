import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { SubscriptionsScreen } from '@/features/admin';

export const metadata: Metadata = {
  title: 'Matrículas e mensalidades',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function AdminSubscriptionsPage(): ReactElement {
  return <SubscriptionsScreen />;
}
