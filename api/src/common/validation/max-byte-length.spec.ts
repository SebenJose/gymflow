import { validate } from 'class-validator';
import { MaxByteLength, maxByteLength } from './max-byte-length.js';

const LIMIT = 72;
const MESSAGE = 'muito longo';

class Sample {
  @MaxByteLength(LIMIT, { message: MESSAGE })
  value: unknown = '';
}

async function errorsFor(value: unknown): Promise<string[]> {
  const sample = new Sample();
  sample.value = value;
  const errors = await validate(sample);
  return errors.flatMap((error) => Object.values(error.constraints ?? {}));
}

describe('maxByteLength', () => {
  it('aceita texto ASCII no limite', () => {
    expect(maxByteLength('a'.repeat(LIMIT), LIMIT)).toBe(true);
  });

  it('conta bytes, não caracteres: 72 "é" ocupam 144 bytes', () => {
    expect(maxByteLength('é'.repeat(LIMIT), LIMIT)).toBe(false);
  });

  it('aceita acentos enquanto couberem em bytes', () => {
    expect(maxByteLength('é'.repeat(LIMIT / 2), LIMIT)).toBe(true);
  });

  it('conta o emoji como 4 bytes', () => {
    expect(maxByteLength(`${'a'.repeat(LIMIT - 3)}💪`, LIMIT)).toBe(false);
  });

  it('rejeita valores que não são texto', () => {
    expect(maxByteLength(LIMIT, LIMIT)).toBe(false);
  });
});

describe('MaxByteLength', () => {
  it('não gera erro dentro do limite', async () => {
    await expect(errorsFor('a'.repeat(LIMIT))).resolves.toEqual([]);
  });

  it('gera o erro com a mensagem informada acima do limite', async () => {
    await expect(errorsFor('é'.repeat(LIMIT))).resolves.toEqual([MESSAGE]);
  });
});
