// Foco perdido: sumiu para o body ou ficou num diálogo que já está saindo (a animação mantém o nó no DOM).
// Usada depois de uma ação concluída, quando ainda não há diálogo aberto por outro motivo.
export function isFocusLost(): boolean {
  const active = document.activeElement;
  if (active === null || active === document.body) return true;
  return active.closest('[role="dialog"]') !== null;
}
