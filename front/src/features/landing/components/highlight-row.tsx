import type { ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { FadeIn } from './fade-in';

type HighlightRowProps = {
  title: string;
  description: string;
  illustration: ReactNode;
  illustrationFirst?: boolean | undefined;
};

// Texto e ilustração lado a lado; no celular o texto vem sempre primeiro.
export function HighlightRow({
  title,
  description,
  illustration,
  illustrationFirst = false,
}: HighlightRowProps): ReactElement {
  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <FadeIn className={cn('flex flex-col gap-4', illustrationFirst && 'lg:order-2')}>
        <h2 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.8px] text-foreground md:text-4xl md:tracking-[-1.1px]">
          {title}
        </h2>
        <p className="text-lg leading-[1.55] text-muted">{description}</p>
      </FadeIn>
      <FadeIn delay={0.1} className={cn(illustrationFirst && 'lg:order-1')}>
        {illustration}
      </FadeIn>
    </div>
  );
}
