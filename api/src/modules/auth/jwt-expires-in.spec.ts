import { expiresInToMs, parseExpiresIn } from './jwt-expires-in.js';

describe('expiresInToMs', () => {
  it.each([
    ['3600', 3_600_000],
    ['500ms', 500],
    ['30 m', 1_800_000],
    ['12h', 43_200_000],
    ['1d', 86_400_000],
    ['1D', 86_400_000],
    ['2w', 1_209_600_000],
    ['1y', 31_557_600_000],
  ])('converte "%s" em %i ms', (value, expected) => {
    expect(expiresInToMs(value)).toBe(expected);
  });

  it.each(['', 'um dia', '-5', '1.5h'])('rejeita "%s"', (value) => {
    expect(() => expiresInToMs(value)).toThrow(/JWT_EXPIRES_IN inválido/);
  });
});

describe('parseExpiresIn', () => {
  it.each(['1d', '12h', '30 m', '1H'])('aceita a duração "%s"', (value) => {
    expect(parseExpiresIn(value)).toBe(value);
  });

  it('converte segundos puros em número', () => {
    expect(parseExpiresIn('3600')).toBe(3600);
  });

  it.each(['', 'um dia', '1 dia', '-5'])('rejeita "%s"', (value) => {
    expect(() => parseExpiresIn(value)).toThrow(/JWT_EXPIRES_IN inválido/);
  });
});
