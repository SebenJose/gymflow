import { describe, expect, it } from 'vitest';
import { formatClassPlace, formatInstructorAndRoom } from './class-place';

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

describe('formatInstructorAndRoom', () => {
  const source = { room: 'Sala 1', instructor: { name: 'Carlos Lima' } };

  it('põe o instrutor antes da sala, com o nome completo', () => {
    expect(formatInstructorAndRoom(source, false)).toBe('Carlos Lima · Sala 1');
  });

  it('usa só o primeiro nome na versão curta', () => {
    expect(formatInstructorAndRoom(source, true)).toBe('Carlos · Sala 1');
  });

  it('sem sala e sem instrutor, mostra o texto padrão', () => {
    expect(formatInstructorAndRoom({ room: ' ', instructor: null }, false)).toBe('Sem instrutor');
  });
});
