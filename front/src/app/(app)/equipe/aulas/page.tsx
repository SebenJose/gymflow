import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { StaffClassesScreen } from '@/features/classes';

export const metadata: Metadata = {
  title: 'Gestão de aulas',
};

// Renderizada dentro do shell do grupo (app): o <main> já vem do shell, aqui só compõe.
export default function StaffClassesPage(): ReactElement {
  return <StaffClassesScreen />;
}
