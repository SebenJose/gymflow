import type { ReactElement } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { ROLE_LABEL } from '@/lib/roles';
import type { Profile } from '../schemas/profile-schema';

const MEMBER_SINCE_FORMAT = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });

type IdentityCardProps = {
  profile: Profile;
};

// Cartão à direita: avatar com as iniciais, nome e "Aluno desde março de 2024".
// O botão "Trocar foto" entra com a API de foto (C6).
export function IdentityCard({ profile }: IdentityCardProps): ReactElement {
  const since = MEMBER_SINCE_FORMAT.format(new Date(profile.createdAt));

  return (
    <Card className="flex flex-col items-center gap-3 py-8 text-center">
      <Avatar name={profile.name} size="lg" className="size-[88px] text-[32px]" />
      <h2 className="pt-2 text-[22px] font-semibold break-words text-foreground">{profile.name}</h2>
      <p className="text-sm text-muted">{`${ROLE_LABEL[profile.role]} desde ${since}`}</p>
    </Card>
  );
}
