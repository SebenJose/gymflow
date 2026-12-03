'use client';

import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useAvatarChange } from '../hooks/use-avatar-change';
import { useProfile } from '../hooks/use-profile';
import { IdentityCard } from './identity-card';
import { PasswordCard } from './password-card';
import { PersonalDataCard } from './personal-data-card';
import { SubscriptionCard } from './subscription-card';

const GRID_CLASSES = 'grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]';

// Compõe o perfil. A matrícula só existe para aluno: para os outros papéis o cartão nem é montado.
export function ProfileScreen(): ReactElement {
  const { data, error, reload } = useProfile();
  const avatarChange = useAvatarChange(reload);

  if (error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar seu perfil" onRetry={reload} />
      </Card>
    );
  }
  // Depois de salvar, a recarga mantém os dados atuais na tela: o esqueleto só aparece na primeira carga.
  if (data === undefined) {
    return (
      <div role="status" aria-label="Carregando perfil" className={GRID_CLASSES}>
        <Skeleton className="h-[330px] rounded-2xl" />
        <Skeleton className="h-[270px] rounded-2xl" />
      </div>
    );
  }

  return (
    <div className={GRID_CLASSES}>
      <div className="flex flex-col gap-6">
        <PersonalDataCard profile={data} onSaved={reload} />
        <PasswordCard />
      </div>
      {/* No celular, quem é e a matrícula vêm antes dos formulários. */}
      <div className="order-first flex flex-col gap-6 lg:order-none">
        <IdentityCard profile={data} avatarChange={avatarChange} />
        {data.role === 'student' ? <SubscriptionCard /> : null}
      </div>
    </div>
  );
}
