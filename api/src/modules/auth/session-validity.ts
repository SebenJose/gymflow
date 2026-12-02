const MS_PER_SECOND = 1000;

/**
 * Marco de corte das sessões, truncado para o segundo. O `iat` do JWT é em segundos inteiros
 * (arredondado para baixo): sem truncar, o login feito no mesmo segundo da redefinição teria
 * `iat` menor que o marco e seria recusado. O preço é que um token emitido nesse mesmo segundo,
 * antes da redefinição, continua valendo — janela de no máximo 1 s.
 */
export function sessionsCutoffAt(now: Date): Date {
  return new Date(Math.floor(now.getTime() / MS_PER_SECOND) * MS_PER_SECOND);
}

/**
 * Indica se o token foi revogado: emitido antes do marco de corte do usuário. Token sem `iat`
 * só é aceito enquanto o usuário não tiver marco.
 */
export function isSessionRevoked(issuedAt: number | undefined, validAfter: Date | null): boolean {
  if (validAfter === null) {
    return false;
  }
  return issuedAt === undefined || issuedAt * MS_PER_SECOND < validAfter.getTime();
}
