import {
  DEFAULT_MAIL_FROM,
  type EnvReader,
  mailFrom,
  mailTransportOptions,
} from './mail-transport.js';

function envOf(values: Record<string, string>): EnvReader {
  return (key) => values[key];
}

describe('mailTransportOptions', () => {
  it('fora de produção, sem SMTP_HOST, usa o transporte JSON (sem rede)', () => {
    expect(mailTransportOptions(envOf({ NODE_ENV: 'development' }))).toEqual({
      jsonTransport: true,
    });
    expect(mailTransportOptions(envOf({ NODE_ENV: 'test', SMTP_HOST: ' ' }))).toEqual({
      jsonTransport: true,
    });
  });

  it('em produção exige SMTP_HOST', () => {
    expect(() => mailTransportOptions(envOf({ NODE_ENV: 'production' }))).toThrow(/SMTP_HOST/);
  });

  it('monta o SMTP com porta, TLS e autenticação', () => {
    const env = envOf({
      NODE_ENV: 'production',
      SMTP_HOST: 'smtp.exemplo.dev',
      SMTP_PORT: '465',
      SMTP_SECURE: 'true',
      SMTP_USER: 'gymflow',
      SMTP_PASSWORD: 'segredo',
    });

    expect(mailTransportOptions(env)).toEqual({
      host: 'smtp.exemplo.dev',
      port: 465,
      secure: true,
      auth: { user: 'gymflow', pass: 'segredo' },
    });
  });

  it('sem usuário não envia autenticação, e a porta padrão é a 587', () => {
    expect(mailTransportOptions(envOf({ SMTP_HOST: 'mailpit', SMTP_USER: '' }))).toEqual({
      host: 'mailpit',
      port: 587,
      secure: false,
    });
  });

  it.each(['0', 'abc', '70000', '25.5'])('rejeita SMTP_PORT "%s"', (port) => {
    expect(() => mailTransportOptions(envOf({ SMTP_HOST: 'mailpit', SMTP_PORT: port }))).toThrow(
      /SMTP_PORT inválida/,
    );
  });
});

describe('mailFrom', () => {
  it('usa MAIL_FROM ou o remetente padrão', () => {
    expect(mailFrom(envOf({ MAIL_FROM: 'Academia <a@b.dev>' }))).toBe('Academia <a@b.dev>');
    expect(mailFrom(envOf({}))).toBe(DEFAULT_MAIL_FROM);
  });
});
