'use client';

import { useRef, useState } from 'react';
import { USER_ROLES, type UserRole } from '@/lib/roles';

// Teclas que mudam a opção do select fechado sem escolher de fato (setas, Home/End, letras).
const NAVIGATION_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

function isNavigationKey(key: string): boolean {
  return NAVIGATION_KEYS.has(key) || (key.length === 1 && key !== ' ');
}

// O select nativo entrega string; só um valor de USER_ROLES passa, sem asserção de tipo.
function toUserRole(raw: string): UserRole | undefined {
  return USER_ROLES.find((role) => role === raw);
}

// Só os campos lidos dos eventos do select: os eventos do React cabem aqui sem conversão.
type SelectChange = { target: { value: string } };
type SelectKey = { key: string };

export type RoleDraftHandlers = {
  value: UserRole;
  onChange: (event: SelectChange) => void;
  onKeyDown: (event: SelectKey) => void;
  onPointerDown: () => void;
  onBlur: () => void;
};

// O select fechado dispara `change` a cada seta: pelo teclado, a opção fica como rascunho e só
// vai para a confirmação com Enter ou ao sair do campo (Esc desfaz). Com o mouse, a escolha é
// direta. Assim a confirmação abre uma vez, para o papel escolhido, e não a cada seta.
export function useRoleDraft(
  role: UserRole,
  onCommit: (role: UserRole) => void,
): RoleDraftHandlers {
  const [draft, setDraft] = useState<UserRole | undefined>(undefined);
  const isKeyboard = useRef(false);

  const commit = (): void => {
    if (draft === undefined) return;
    setDraft(undefined);
    onCommit(draft);
  };

  return {
    value: draft ?? role,
    onChange: (event) => {
      const next = toUserRole(event.target.value);
      if (next === undefined) return;
      if (isKeyboard.current) setDraft(next === role ? undefined : next);
      else onCommit(next);
    },
    onKeyDown: (event) => {
      if (event.key === 'Enter') commit();
      else if (event.key === 'Escape') setDraft(undefined);
      isKeyboard.current = isNavigationKey(event.key);
    },
    onPointerDown: () => {
      isKeyboard.current = false;
    },
    onBlur: commit,
  };
}
