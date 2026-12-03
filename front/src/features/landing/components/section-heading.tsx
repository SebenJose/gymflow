import type { ReactElement } from 'react';
import { FadeIn } from './fade-in';

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  titleId: string;
};

// Cabeçalho das seções numeradas: rótulo em destaque e título.
export function SectionHeading({ eyebrow, title, titleId }: SectionHeadingProps): ReactElement {
  return (
    <FadeIn className="flex max-w-[720px] flex-col gap-3.5">
      <p className="font-mono text-xs font-medium tracking-[1px] text-primary uppercase">
        {eyebrow}
      </p>
      <h2
        id={titleId}
        className="text-[32px] leading-[1.1] font-semibold tracking-[-1px] text-foreground md:text-[40px] md:tracking-[-1.4px]"
      >
        {title}
      </h2>
    </FadeIn>
  );
}
