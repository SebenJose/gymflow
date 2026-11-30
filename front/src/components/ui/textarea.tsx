import type { ComponentProps, ReactElement } from 'react';

import { CONTROL_BASE_CLASSES } from './input';

export function Textarea({ className, ...rest }: ComponentProps<'textarea'>): ReactElement {
  return (
    <textarea
      {...rest}
      className={`${CONTROL_BASE_CLASSES} min-h-24 resize-y py-3 ${className ?? ''}`}
    />
  );
}
