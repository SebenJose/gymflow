import Link from 'next/link';
import type { ReactElement, ReactNode } from 'react';

const LINK_BUTTON_CLASSES =
  'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90';

type PrimaryLinkButtonProps = {
  href: string;
  children: ReactNode;
};

// Link com cara de botão: <Link> não é <button>, então não passa pelo componente Button.
export function PrimaryLinkButton({ href, children }: PrimaryLinkButtonProps): ReactElement {
  return (
    <Link href={href} className={LINK_BUTTON_CLASSES}>
      {children}
    </Link>
  );
}
