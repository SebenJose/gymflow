'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type BodyPortalProps = {
  children: ReactNode;
};

function subscribeNever(): () => void {
  return () => {};
}

// No servidor não há document: nada é renderizado até o cliente assumir.
function isClient(): boolean {
  return true;
}

function isServer(): boolean {
  return false;
}

// Renderiza no <body>, fora de qualquer ancestral com transform (como a barra lateral, que
// desliza no mobile): ali um `position: fixed` passaria a valer só dentro do ancestral.
export function BodyPortal({ children }: BodyPortalProps): ReactNode {
  const isMounted = useSyncExternalStore(subscribeNever, isClient, isServer);
  return isMounted ? createPortal(children, document.body) : null;
}
