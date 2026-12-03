import type { ReactElement } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { avatarImageUrl } from '@/lib/api-base-url';
import { ROLE_LABEL } from '@/lib/roles';
import type { AvatarChange } from '../hooks/use-avatar-change';
import type { Profile } from '../schemas/profile-schema';
import { AvatarPicker } from './avatar-picker';

const MEMBER_SINCE_FORMAT = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });

type IdentityCardProps = {
  profile: Profile;
  avatarChange: AvatarChange;
};

// Cartão à direita: foto (ou iniciais), nome, "Aluno desde março de 2024" e "Trocar foto".
export function IdentityCard({ profile, avatarChange }: IdentityCardProps): ReactElement {
  const since = MEMBER_SINCE_FORMAT.format(new Date(profile.createdAt));

  return (
    <Card className="flex flex-col items-center gap-3 py-8 text-center">
      <Avatar
        name={profile.name}
        imageUrl={avatarImageUrl(profile.avatarUrl)}
        size="lg"
        bordered
        className="size-[88px] text-[32px]"
      />
      <h2 className="pt-2 text-[22px] font-semibold break-words text-foreground">{profile.name}</h2>
      <p className="text-sm text-muted">{`${ROLE_LABEL[profile.role]} desde ${since}`}</p>
      <AvatarPicker
        hasPhoto={profile.avatarUrl !== null}
        isPending={avatarChange.isPending}
        onPick={avatarChange.upload}
        onRemove={avatarChange.remove}
      />
    </Card>
  );
}
