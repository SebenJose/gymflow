import type { ReactElement } from 'react';
import { AppShell } from '@/components/layout/app-shell';

export default function AppLayout({ children }: LayoutProps<'/'>): ReactElement {
  return <AppShell>{children}</AppShell>;
}
