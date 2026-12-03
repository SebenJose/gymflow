import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { PlansScreen } from '@/features/plans';

export const metadata: Metadata = {
  title: 'Planos',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function PlanosPage(): ReactElement {
  return <PlansScreen />;
}
