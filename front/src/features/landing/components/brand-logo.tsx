import { Dumbbell } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';

type BrandLogoSize = 'md' | 'sm';

type BrandLogoProps = {
  size?: BrandLogoSize | undefined;
};

const SIZE_CLASSES: Record<BrandLogoSize, { link: string; mark: string; icon: string }> = {
  md: {
    link: 'text-xl font-semibold tracking-[-0.4px]',
    mark: 'size-8 rounded-lg',
    icon: 'size-[18px]',
  },
  sm: { link: 'text-base font-bold', mark: 'size-6 rounded-lg', icon: 'size-3.5' },
};

export function BrandLogo({ size = 'md' }: BrandLogoProps): ReactElement {
  const classes = SIZE_CLASSES[size];
  return (
    <Link href="/" className={`flex items-center gap-2.5 text-foreground ${classes.link}`}>
      <span
        className={`grid place-items-center bg-primary text-primary-foreground ${classes.mark}`}
      >
        <Dumbbell aria-hidden className={classes.icon} />
      </span>
      gymflow
    </Link>
  );
}
