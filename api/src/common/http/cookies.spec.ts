import { readCookie } from './cookies.js';

describe('readCookie', () => {
  it('devolve undefined sem cabeçalho Cookie', () => {
    expect(readCookie(undefined, 'sessao')).toBeUndefined();
  });

  it('lê o cookie pedido entre vários, ignorando espaços', () => {
    expect(readCookie('a=1;  sessao=abc.def ; b=2', 'sessao')).toBe('abc.def');
  });

  it('não confunde nomes que só começam igual', () => {
    expect(readCookie('sessao_antiga=x; sessao=y', 'sessao')).toBe('y');
    expect(readCookie('sessao_antiga=x', 'sessao')).toBeUndefined();
  });

  it('preserva "=" dentro do valor', () => {
    expect(readCookie('sessao=a=b==', 'sessao')).toBe('a=b==');
  });

  it('decodifica o valor percentual e remove aspas', () => {
    expect(readCookie('sessao=a%20b', 'sessao')).toBe('a b');
    expect(readCookie('sessao="abc"', 'sessao')).toBe('abc');
  });

  it('usa o primeiro quando o nome se repete', () => {
    expect(readCookie('sessao=1; sessao=2', 'sessao')).toBe('1');
  });

  it.each(['sessao=', 'sessao', 'sessao=%E0%A4%A', ''])('trata "%s" como ausente', (header) => {
    expect(readCookie(header, 'sessao')).toBeUndefined();
  });
});
