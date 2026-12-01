import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { PlansAdminScreen } from '@/features/plans';

export const metadata: Metadata = {
  title: 'Gestão de planos',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function AdminPlansPage(): ReactElement {
  return <PlansAdminScreen />;
}
