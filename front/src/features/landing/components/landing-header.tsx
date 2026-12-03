import Link from 'next/link';
import type { ReactElement } from 'react';
import { NAV_LINKS } from '../constants/landing-content';
import { LANDING_CONTAINER_CLASSES } from '../constants/landing-layout';
import { BrandLogo } from './brand-logo';
import { LandingCtas } from './landing-ctas';

export function LandingHeader(): ReactElement {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div
        className={`flex h-[62px] items-center justify-between gap-4 ${LANDING_CONTAINER_CLASSES}`}
      >
        <div className="flex items-center gap-12">
          <BrandLogo />
          <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <LandingCtas variant="header" />
      </div>
    </header>
  );
}
