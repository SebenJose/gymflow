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

  it('neutraliza texto que viraria fórmula, sem mexer em número negativo', () => {
    expect(
      toCsv(['Nome'], [['=HYPERLINK("http://x";"clique")'], ['+cmd'], ['-1'], ['@SUM(A1)']]),
    ).toBe('Nome\r\n"\'=HYPERLINK(""http://x"";""clique"")"\r\n\'+cmd\r\n\'-1\r\n\'@SUM(A1)');
    expect(toCsv(['Diferença'], [[-4000]])).toBe('Diferença\r\n-4000');
  });
});
