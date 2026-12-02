import { Pencil } from 'lucide-react';
import type { ReactElement } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatDate } from '@/lib/format';
import { ROLE_LABEL } from '@/lib/roles';
import type { Profile } from '../schemas/profile-schema';

type ProfileCardProps = {
  profile: Profile;
  onEdit: () => void;
};

// Nome e e-mail longos quebram linha em vez de cortar: o dado precisa ser legível por inteiro.
export function ProfileCard({ profile, onEdit }: ProfileCardProps): ReactElement {
  const fields = [
    { label: 'Nome completo', value: profile.name },
    { label: 'E-mail', value: profile.email },
    { label: 'Papel', value: ROLE_LABEL[profile.role] },
    { label: 'Membro desde', value: formatDate(profile.createdAt) },
  ];

  return (
    <Card className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Avatar name={profile.name} size="lg" />
        <div className="min-w-0">
          <h2 className="text-lg font-semibold break-words text-foreground">{profile.name}</h2>
          <p className="text-sm text-muted">{ROLE_LABEL[profile.role]}</p>
        </div>
      </div>
      <dl className="grid gap-6 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.label} className="flex min-w-0 flex-col gap-1.5">
            <dt className="text-sm text-muted">{field.label}</dt>
            <dd className="text-base font-semibold break-all text-foreground">{field.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex justify-end">
        <Button variant="secondary" onClick={onEdit}>
          <Pencil aria-hidden="true" className="size-4" />
          Editar perfil
        </Button>
      </div>
    </Card>
  );
}
