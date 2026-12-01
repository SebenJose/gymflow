import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { StudentHome } from '@/features/dashboard';

export const metadata: Metadata = {
  title: 'Início',
};

// Renderizada dentro do shell do grupo (app): a página só compõe, sem outro <main>.
export default function InicioPage(): ReactElement {
  return <StudentHome />;
}
