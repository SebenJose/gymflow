import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';

describe('toCsv', () => {
  it('separa por ponto e vírgula e quebra linha com CRLF', () => {
    expect(toCsv(['A', 'B'], [['x', 1]])).toBe('A;B\r\nx;1');
  });

  it('põe aspas só onde precisa e dobra as aspas internas', () => {
    expect(toCsv(['Nome'], [['Ana "Aninha"; Lima'], ['Bia']])).toBe(
      'Nome\r\n"Ana ""Aninha""; Lima"\r\nBia',
    );
  });
});
