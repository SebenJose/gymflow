import { validate } from 'class-validator';
import { IsCpf, isValidCpf, normalizeCpf } from './cpf.js';

const VALID_CPF = '52998224725';
const MESSAGE = 'CPF inválido';

class Sample {
  @IsCpf({ message: MESSAGE })
  value: unknown = '';
}

async function errorsFor(value: unknown): Promise<string[]> {
  const sample = new Sample();
  sample.value = value;
  const errors = await validate(sample);
  return errors.flatMap((error) => Object.values(error.constraints ?? {}));
}

describe('isValidCpf', () => {
  it.each([VALID_CPF, '15350946056', '74697131401', '11144477735'])('aceita %s', (cpf) => {
    expect(isValidCpf(cpf)).toBe(true);
  });

  it('aceita CPF em que o resto 10 vira o dígito 0', () => {
    // Em 390.533.447-05 a conta do primeiro dígito dá resto 10.
    expect(isValidCpf('39053344705')).toBe(true);
  });

  it.each([
    ['primeiro dígito verificador errado', '52998224715'],
    ['segundo dígito verificador errado', '52998224726'],
    ['todos os dígitos iguais', '11111111111'],
    ['menos de 11 dígitos', '5299822472'],
    ['mais de 11 dígitos', '529982247250'],
    ['máscara (ela sai antes da validação)', '529.982.247-25'],
    ['letras', '5299822472a'],
  ])('rejeita %s', (_case, cpf) => {
    expect(isValidCpf(cpf)).toBe(false);
  });

  it('rejeita valores que não são texto', () => {
    expect(isValidCpf(52998224725)).toBe(false);
    expect(isValidCpf(null)).toBe(false);
  });
});

describe('normalizeCpf', () => {
  it('tira a máscara completa', () => {
    expect(normalizeCpf('529.982.247-25')).toBe(VALID_CPF);
  });

  it('mantém o que não tem a máscara completa, para a validação decidir', () => {
    expect(normalizeCpf(VALID_CPF)).toBe(VALID_CPF);
    expect(normalizeCpf('529982247-25')).toBe('529982247-25');
    expect(normalizeCpf(42)).toBe(42);
  });
});

describe('IsCpf', () => {
  it('não gera erro com CPF válido', async () => {
    await expect(errorsFor(VALID_CPF)).resolves.toEqual([]);
  });

  it('gera o erro com a mensagem informada', async () => {
    await expect(errorsFor('12345678900')).resolves.toEqual([MESSAGE]);
  });
});
