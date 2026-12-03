export type RowBox = { top: number; height: number };

// Linha sob o ponteiro durante o arraste: passa para a vizinha só depois do meio dela, para a
// linha não ficar pulando quando o ponteiro está perto da borda. Fora da lista, prende nas pontas.
export function dragTargetIndex(
  pointerY: number,
  rows: readonly RowBox[],
  current: number,
): number {
  let target = current;
  while (target > 0) {
    const above = rows[target - 1];
    if (above === undefined || pointerY >= above.top + above.height / 2) break;
    target -= 1;
  }
  while (target < rows.length - 1) {
    const below = rows[target + 1];
    if (below === undefined || pointerY <= below.top + below.height / 2) break;
    target += 1;
  }
  return target;
}

// Perto da borda da tela, a página rola sozinha para o arraste alcançar linhas fora da vista
// (no toque a alça bloqueia a rolagem do navegador).
const EDGE_PX = 64;
// Embaixo a faixa é maior: no celular a barra de navegação fixa cobre os últimos ~64 px.
const BOTTOM_EDGE_PX = 140;
const SCROLL_STEP_PX = 12;

// Só rola se ainda houver lista escondida além daquela borda.
export function edgeScrollDelta(clientY: number, list: Element): number {
  const { top, bottom } = list.getBoundingClientRect();
  if (clientY < EDGE_PX && top < 0) return -SCROLL_STEP_PX;
  if (clientY > window.innerHeight - BOTTOM_EDGE_PX && bottom > window.innerHeight) {
    return SCROLL_STEP_PX;
  }
  return 0;
}

// Até esse deslocamento, soltar conta como clique na alça, não como arraste.
const TAP_SLOP_PX = 6;

type Point = { clientX: number; clientY: number };

/** Se o ponteiro andou o bastante (em qualquer direção) para deixar de ser um clique. */
export function isBeyondTapSlop(point: Point, start: { startX: number; startY: number }): boolean {
  return Math.hypot(point.clientX - start.startX, point.clientY - start.startY) > TAP_SLOP_PX;
}

// Espera pela troca no DOM. Passado isso a lista mudou por fora: vale o índice do DOM, sem
// repetir o movimento (o arraste continua).
const MAX_PENDING_MS = 1000;

// Sem a troca anterior no DOM, medir de novo repetiria o movimento sobre o estado já mudado.
export function isWaitingForDom(
  pending: number | undefined,
  domIndex: number,
  since: number,
): boolean {
  return (
    pending !== undefined && domIndex !== pending && performance.now() - since < MAX_PENDING_MS
  );
}
