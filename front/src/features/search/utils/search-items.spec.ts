import { describe, expect, it } from 'vitest';
import type { SearchResult } from '../schemas/search-schema';
import { groupSearchItems, matchPages, toSearchItems } from './search-items';

const PAGES = [
  { label: 'Início', href: '/inicio' },
  { label: 'Histórico', href: '/historico' },
  { label: 'Meus treinos', href: '/treinos' },
];

function result(type: SearchResult['type'], id: string): SearchResult {
  return { type, id, title: `T ${id}`, subtitle: `S ${id}` };
}

describe('matchPages', () => {
  it('encontra sem acento nem maiúscula e ignora termo vazio', () => {
    expect(matchPages(PAGES, 'HISTO').map((item) => item.href)).toEqual(['/historico']);
    expect(matchPages(PAGES, 'inicio').map((item) => item.title)).toEqual(['Início']);
    expect(matchPages(PAGES, '   ')).toEqual([]);
  });
});

describe('toSearchItems', () => {
  it('leva cada tipo à tela do papel e descarta o que não tem tela', () => {
    expect(
      toSearchItems([result('workout', 'w1'), result('plan', 'p1')], 'student').map(
        (item) => item.href,
      ),
    ).toEqual(['/treinos/w1', '/planos']);
    expect(
      toSearchItems([result('student', 's1'), result('workout', 'w1')], 'instructor').map(
        (item) => item.href,
      ),
    ).toEqual(['/instrutor/alunos/s1', '/instrutor/fichas/w1']);
    expect(
      toSearchItems([result('user', 'u1'), result('unit', 'un1')], 'admin').map((item) => item.key),
    ).toEqual(['user:u1']);
  });
});

describe('groupSearchItems', () => {
  it('agrupa por tipo, na ordem de chegada, com o rótulo do grupo', () => {
    const items = [
      ...matchPages(PAGES, 'treino'),
      ...toSearchItems([result('workout', 'w1'), result('class', 'c1')], 'student'),
    ];
    expect(groupSearchItems(items).map((group) => [group.label, group.items.length])).toEqual([
      ['Páginas', 1],
      ['Fichas', 1],
      ['Aulas', 1],
    ]);
  });
});
