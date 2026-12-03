import { describe, expect, it } from 'vitest';
import { formatClassPlace } from './class-place';

describe('formatClassPlace', () => {
  it('junta a sala e o primeiro nome do instrutor', () => {
    expect(formatClassPlace({ room: 'Sala 2', instructor: { name: 'Rafael Souza' } })).toBe(
      'Sala 2 · Rafael',
    );
  });

  it('sem sala mostra só o instrutor', () => {
    expect(formatClassPlace({ room: null, instructor: { name: 'Ana Prado' } })).toBe('Ana');
  });

  it('sem instrutor avisa no lugar do nome', () => {
    expect(formatClassPlace({ room: 'Box', instructor: null })).toBe('Box · Sem instrutor');
  });

  it('trata sala e nome só com espaços como vazios', () => {
    expect(formatClassPlace({ room: '   ', instructor: { name: '  ' } })).toBe('Sem instrutor');
  });
});
