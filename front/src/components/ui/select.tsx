import { ChevronDown } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';

import { CONTROL_BASE_CLASSES } from './input';

// O select nativo é mantido (acessibilidade e teclado de graça); só a seta é trocada.
export function Select({ className, children, ...rest }: ComponentProps<'select'>): ReactElement {
  return (
    <div className="relative w-full">
      <select
        {...rest}
        className={`${CONTROL_BASE_CLASSES} h-12 appearance-none pr-10 ${className ?? ''}`}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
}
