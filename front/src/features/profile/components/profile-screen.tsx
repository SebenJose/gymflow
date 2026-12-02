'use client';

import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useEditProfile } from '../hooks/use-edit-profile';
import { useProfile } from '../hooks/use-profile';
import { EditProfileDialog } from './edit-profile-dialog';
import { ProfileCard } from './profile-card';
import { SubscriptionCard } from './subscription-card';

// Compõe o perfil. A matrícula só existe para aluno: para os outros papéis o cartão nem é montado.
export function ProfileScreen(): ReactElement {
  const profile = useProfile();
  const { data, error, isLoading, reload } = profile;
  const editProfile = useEditProfile(data, reload);

  if (error !== undefined) {
    return (
      <Card>
        <ErrorState message="Não foi possível carregar seu perfil" onRetry={reload} />
      </Card>
    );
  }
  // Com dados antigos durante uma recarga, mostra o esqueleto para não exibir informação desatualizada.
  if (data === undefined || isLoading) {
    return (
      <div
        role="status"
        aria-label="Carregando perfil"
        className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
      >
        <Skeleton className="h-[260px] rounded-2xl" />
        <Skeleton className="h-[200px] rounded-2xl" />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ProfileCard profile={data} onEdit={editProfile.open} />
        {data.role === 'student' ? <SubscriptionCard /> : null}
      </div>
      <EditProfileDialog
        isOpen={editProfile.isOpen}
        email={data.email}
        form={editProfile.form}
        submission={editProfile.submission}
        onClose={editProfile.close}
      />
    </>
  );
}
