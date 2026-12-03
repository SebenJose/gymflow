import type { ReactElement, ReactNode } from 'react';

type AuthHeadingProps = {
  title: string;
  subtitle: ReactNode;
};

// Título e subtítulo dos cartões de entrada, cadastro e recuperação de senha.
export function AuthHeading({ title, subtitle }: AuthHeadingProps): ReactElement {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-[26px] font-semibold tracking-[-0.8px] text-foreground">{title}</h1>
      <p className="text-base text-muted">{subtitle}</p>
    </div>
  );
}
