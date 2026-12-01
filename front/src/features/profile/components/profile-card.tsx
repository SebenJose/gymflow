import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { formatDate, initials } from '@/lib/format';
import { ROLE_LABEL } from '@/lib/roles';
import type { Profile } from '../schemas/profile-schema';

type ProfileCardProps = {
  profile: Profile;
};

// Nome e e-mail longos quebram linha em vez de cortar: o dado precisa ser legível por inteiro.
export function ProfileCard({ profile }: ProfileCardProps): ReactElement {
  const fields = [
    { label: 'Nome completo', value: profile.name },
    { label: 'E-mail', value: profile.email },
    { label: 'Papel', value: ROLE_LABEL[profile.role] },
    { label: 'Membro desde', value: formatDate(profile.createdAt) },
  ];

  return (
    <Card className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xl font-semibold text-foreground"
        >
          {initials(profile.name)}
        </span>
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
    </Card>
  );
}
