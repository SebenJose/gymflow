// Num módulo à parte porque o cliente HTTP importa a sessão, e quem mostra a foto não precisa dele.
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333/api';

/**
 * Endereço completo da foto de perfil. A API devolve só o caminho (`/users/<id>/avatar?v=…`), e é
 * ele que fica na sessão e no perfil: a conversão acontece só na hora de mostrar.
 */
export function avatarImageUrl(path: string | null): string | null {
  return path === null ? null : `${API_BASE_URL}${path}`;
}
