import Link from 'next/link';
import type { ReactElement } from 'react';
import { NAV_LINKS } from '../constants/landing-content';
import { BrandLogo } from './brand-logo';
import { LandingCtas } from './landing-ctas';

export function LandingHeader(): ReactElement {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 md:px-10">
        <BrandLogo />
        <nav
          aria-label="Principal"
          className="hidden items-center gap-7 text-sm text-muted md:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <LandingCtas variant="header" />
      </div>
    </header>
  );
}
