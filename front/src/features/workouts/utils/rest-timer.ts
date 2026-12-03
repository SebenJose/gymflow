const MS_PER_SECOND = 1000;

/** Segundos que faltam para o descanso acabar (nunca negativo), arredondados para cima. */
export function restSecondsLeft(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / MS_PER_SECOND));
}

/** Instante em que um descanso de `seconds` iniciado em `now` termina. */
export function restEndsAt(seconds: number, now: number): number {
  return now + seconds * MS_PER_SECOND;
}
