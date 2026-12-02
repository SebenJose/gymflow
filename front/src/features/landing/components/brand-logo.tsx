import { Dumbbell } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';

export function BrandLogo(): ReactElement {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-base font-semibold text-foreground">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Dumbbell aria-hidden className="size-4" />
      </span>
      gymflow
    </Link>
  );
}
