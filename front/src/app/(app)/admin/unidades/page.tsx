import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { UnitsAdminScreen } from '@/features/units';

export const metadata: Metadata = {
  title: 'Unidades',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function AdminUnitsPage(): ReactElement {
  return <UnitsAdminScreen />;
}
