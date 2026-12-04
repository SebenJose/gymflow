import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { ClassesSchedule } from '@/features/classes';

export const metadata: Metadata = {
  title: 'Aulas coletivas',
};

// Renderizada dentro do shell do grupo (app): a página só compõe, sem outro <main>. O cabeçalho
// fica na agenda, porque as abas "Agenda / Minhas reservas" moram nele.
export default function AulasPage(): ReactElement {
  return <ClassesSchedule />;
}
