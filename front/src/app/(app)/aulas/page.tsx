import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { ClassesSchedule } from '@/features/classes';

export const metadata: Metadata = {
  title: 'Aulas coletivas',
};

// Renderizada dentro do shell do grupo (app): a página só compõe, sem outro <main>.
export default function AulasPage(): ReactElement {
  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Aulas coletivas</h1>
        <p className="text-sm text-muted">Reserve sua vaga nas aulas da semana.</p>
      </header>
      <ClassesSchedule />
    </div>
  );
}
