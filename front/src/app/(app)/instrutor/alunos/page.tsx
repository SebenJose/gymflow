import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { StudentsView } from '@/features/instructor';

export const metadata: Metadata = {
  title: 'Meus alunos',
};

export default function StudentsPage(): ReactElement {
  return <StudentsView />;
}
