import type { ReactElement } from 'react';
import { LinkButton } from '@/components/ui/link-button';
import type { Session } from '../schemas/session-schema';

type OtherSessionNoticeProps = {
  session: Session;
};

// Só um treino fica aberto por vez: com outra ficha em andamento, o caminho é voltar para ela.
export function OtherSessionNotice({ session }: OtherSessionNoticeProps): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm text-muted">{session.workoutName} está em andamento.</p>
      {session.workoutId === null ? null : (
        <LinkButton href={`/treinos/${session.workoutId}`} variant="secondary">
          Ir para o treino
        </LinkButton>
      )}
    </div>
  );
}
