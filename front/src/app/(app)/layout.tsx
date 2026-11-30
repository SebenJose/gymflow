import type { ReactElement } from 'react';
import { SessionGate } from '@/components/layout/session-gate';

export default function AppLayout({ children }: LayoutProps<'/'>): ReactElement {
  return <SessionGate>{children}</SessionGate>;
}
