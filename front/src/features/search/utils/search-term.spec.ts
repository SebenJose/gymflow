import { describe, expect, it } from 'vitest';
import { canSearchApi, moveIndex, normalizeText } from './search-term';

describe('search-term', () => {
  it('só consulta a API com 2 caracteres ou mais, sem contar espaços', () => {
    expect(canSearchApi('a')).toBe(false);
    expect(canSearchApi(' a ')).toBe(false);
    expect(canSearchApi('ab')).toBe(true);
  });

  it('normaliza acento e maiúscula', () => {
    expect(normalizeText('Histórico AÇÃO')).toBe('historico acao');
  });

  it('as setas dão a volta nas pontas', () => {
    expect(moveIndex(0, -1, 3)).toBe(2);
    expect(moveIndex(2, 1, 3)).toBe(0);
    expect(moveIndex(1, 1, 3)).toBe(2);
    expect(moveIndex(0, 1, 0)).toBe(0);
  });
});
