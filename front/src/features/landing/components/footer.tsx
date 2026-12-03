import type { ReactElement } from 'react';
import { LANDING_CONTAINER_CLASSES } from '../constants/landing-layout';
import { BrandLogo } from './brand-logo';

export function Footer(): ReactElement {
  return (
    <footer className="border-t border-border">
      <div
        className={`flex flex-wrap items-center gap-x-2.5 gap-y-2 py-8 text-sm text-muted ${LANDING_CONTAINER_CLASSES}`}
      >
        <BrandLogo size="sm" />
        <span>© {new Date().getFullYear()} · Sistema de gestão para academias</span>
      </div>
    </footer>
  );
}
