import { passwordResetEmail, passwordResetLink } from './password-reset-email.js';

describe('passwordResetLink', () => {
  it('aponta para a tela de redefinição com o token na query', () => {
    expect(passwordResetLink('http://localhost:3000', 'abc_-1')).toBe(
      'http://localhost:3000/redefinir-senha?token=abc_-1',
    );
  });
});

describe('passwordResetEmail', () => {
  const message = passwordResetEmail({
    to: 'ana@gymflow.dev',
    name: 'Ana <b>',
    webUrl: 'http://localhost:3000',
    token: 'tok',
    validMinutes: 30,
  });

  it('traz o link e a validade no texto e no HTML', () => {
    expect(message.to).toBe('ana@gymflow.dev');
    for (const body of [message.text, message.html]) {
      expect(body).toContain('http://localhost:3000/redefinir-senha?token=tok');
      expect(body).toContain('30 minutos');
    }
  });

  it('escapa o nome no HTML', () => {
    expect(message.html).toContain('Olá, Ana &lt;b&gt;!');
    expect(message.html).not.toContain('<b>');
  });
});
