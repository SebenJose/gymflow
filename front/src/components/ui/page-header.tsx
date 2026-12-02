import type { ReactElement, ReactNode, Ref } from 'react';

type PageHeaderProps = {
  title: string;
  subtitle?: ReactNode | undefined;
  actions?: ReactNode | undefined;
  // Alvo de foco programático (ex.: depois de excluir). Só com ele o h1 fica focável.
  titleRef?: Ref<HTMLHeadingElement> | undefined;
};

// Cabeçalho de página: título de 24 px e, à direita, as ações. Alinha pela base, como no protótipo.
export function PageHeader({ title, subtitle, actions, titleRef }: PageHeaderProps): ReactElement {
  const isFocusable = titleRef !== undefined;

  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h1
          ref={titleRef}
          tabIndex={isFocusable ? -1 : undefined}
          className="rounded-md text-2xl leading-[normal] font-semibold tracking-[-0.6px] break-words text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {title}
        </h1>
        {subtitle === undefined ? null : <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {actions === undefined ? null : (
        <div className="flex flex-wrap items-center gap-[10px]">{actions}</div>
      )}
    </header>
  );
}
