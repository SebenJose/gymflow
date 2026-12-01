import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { AttendanceScreen } from '@/features/attendance';

export const metadata: Metadata = {
  title: 'Histórico de frequência',
};

// Renderizada dentro do shell do grupo (app): a página só compõe a tela.
export default function HistoricoPage(): ReactElement {
  return <AttendanceScreen />;
}
