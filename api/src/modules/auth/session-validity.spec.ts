import { isSessionRevoked, sessionsCutoffAt } from './session-validity.js';

describe('sessionsCutoffAt', () => {
  it('trunca o instante para o segundo', () => {
    expect(sessionsCutoffAt(new Date('2026-12-02T12:00:05.987Z'))).toEqual(
      new Date('2026-12-02T12:00:05.000Z'),
    );
  });
});

describe('isSessionRevoked', () => {
  const resetAt = new Date('2026-12-02T12:00:05.987Z');
  const cutoff = sessionsCutoffAt(resetAt);
  const resetSecond = Math.floor(resetAt.getTime() / 1000);

  it('não revoga quando o usuário não tem corte de sessões', () => {
    expect(isSessionRevoked(1, null)).toBe(false);
    expect(isSessionRevoked(undefined, null)).toBe(false);
  });

  it('revoga o token emitido no segundo anterior à redefinição', () => {
    expect(isSessionRevoked(resetSecond - 1, cutoff)).toBe(true);
  });

  it('aceita o login feito no mesmo segundo da redefinição', () => {
    // O `iat` é arredondado para baixo: sem truncar o corte, esse token seria recusado.
    expect(isSessionRevoked(resetSecond, cutoff)).toBe(false);
    expect(isSessionRevoked(resetSecond, resetAt)).toBe(true);
  });

  it('aceita o token emitido depois da redefinição', () => {
    expect(isSessionRevoked(resetSecond + 1, cutoff)).toBe(false);
  });

  it('revoga o token sem `iat` quando há corte de sessões', () => {
    expect(isSessionRevoked(undefined, cutoff)).toBe(true);
  });
});
