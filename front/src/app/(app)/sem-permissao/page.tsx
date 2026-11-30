import { ShieldX } from 'lucide-react';
import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { StatusActions } from '@/components/layout/status-actions';
import { StatusScreen } from '@/components/ui/status-screen';

export const metadata: Metadata = {
  title: 'Sem permissão',
};

// Renderizada dentro do shell do grupo (app): só dá respiro vertical, sem outro <main>.
export default function SemPermissaoPage(): ReactElement {
  return (
    <div className="flex flex-1 flex-col py-20">
      <StatusScreen
        code="403"
        icon={ShieldX}
        title="Você não tem acesso a esta página"
        description="Seu perfil não tem permissão para acessar esta área. Se você acha que deveria ter acesso, fale com a gestão da sua unidade."
        actions={<StatusActions />}
      />
    </div>
  );
}
