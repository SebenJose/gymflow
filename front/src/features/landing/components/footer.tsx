import type { ReactElement } from 'react';
import { BrandLogo } from './brand-logo';

export function Footer(): ReactElement {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex flex-wrap items-center gap-3">
          <BrandLogo />
          <span>© {new Date().getFullYear()} · Sistema de gestão para academias</span>
        </div>
      </div>
    </footer>
  );
}
