import type { ReactElement } from 'react';

type PanelMessageProps = {
  text: string;
};

// Estado do painel sem lista: carregando, vazio ou erro.
export function PanelMessage({ text }: PanelMessageProps): ReactElement {
  return <p className="px-3 py-6 text-center text-sm text-muted">{text}</p>;
}
