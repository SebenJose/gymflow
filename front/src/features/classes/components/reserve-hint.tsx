import Link from 'next/link';
import type { ReactElement } from 'react';

type ReserveHintProps = {
  id: string;
};

// Texto visível (não só title) para o aviso aparecer também no celular, onde não há hover.
export function ReserveHint({ id }: ReserveHintProps): ReactElement {
  return (
    <p id={id} className="text-xs text-muted">
      Ative uma matrícula para reservar.{' '}
      <Link href="/planos" className="font-semibold text-primary underline underline-offset-2">
        Ver planos
      </Link>
    </p>
  );
}
