import { ageOn, isPlausibleBirthDate } from './birth-date.js';

const TODAY = '2026-12-02';

describe('ageOn', () => {
  it('conta o aniversário de hoje', () => {
    expect(ageOn('2000-12-02', TODAY)).toBe(26);
  });

  it('não conta o aniversário de amanhã', () => {
    expect(ageOn('2000-12-03', TODAY)).toBe(25);
  });
});

describe('isPlausibleBirthDate', () => {
  it.each([
    ['exatamente 10 anos', '2016-12-02'],
    ['110 anos, um dia antes de fazer 111', '1915-12-03'],
    ['adulto', '1990-05-20'],
  ])('aceita %s', (_case, birthDate) => {
    expect(isPlausibleBirthDate(birthDate, TODAY)).toBe(true);
  });

  it.each([
    ['data no futuro', '2026-12-03'],
    ['hoje', TODAY],
    ['10 anos incompletos', '2016-12-03'],
    ['111 anos', '1915-12-02'],
  ])('rejeita %s', (_case, birthDate) => {
    expect(isPlausibleBirthDate(birthDate, TODAY)).toBe(false);
  });
});
